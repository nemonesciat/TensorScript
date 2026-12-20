import { fail, type Kind, type Op } from './types.ts'

// Supported Einstein products lower to the same operations as function calls.
export function indexed(text: string, line: number, lookup: (name: string) => Kind) {
  const terms = [...text.matchAll(/(\w+)\s*\[([^\]]+)\]/g)]
  if (
    !terms.length ||
    terms.length > 2 ||
    terms
      .map((t) => t[0])
      .join('')
      .replace(/\s/g, '') !== text.replace(/\s/g, '')
  )
    fail(line, 'Use one trace or two indexed factors, for example A[^i,_j] x[^j].')
  const factors = terms.map(([, name, raw]) => {
    const indices = raw.split(',').map((s) => s.trim())
    const kind = lookup(name)
    if (kind === 'tensor') fail(line, 'Specify output indices after ->.')
    const signs = { map: '^_', vector: '^', covector: '_', scalar: '' }[kind]
    if (
      indices.some((i) => !/^[_^][A-Za-z]$/.test(i)) ||
      indices.map((i) => i[0]).join('') !== signs
    )
      fail(
        line,
        name + ' is a ' + kind + '. Expected index variance ' + (signs || 'with no slots') + '.',
      )
    return {
      name,
      kind,
      up: indices.find((i) => i[0] === '^')?.[1],
      down: indices.find((i) => i[0] === '_')?.[1],
    }
  })
  const [a, b] = factors
  const args = factors.map((f) => f.name)
  if (!b) {
    if (a.up && a.up === a.down) return { op: 'trace' as const, args }
    fail(line, 'A single factor requires a trace, for example A[^i,_i].')
  }
  if (a.up === a.down || b.up === b.down || (a.up && a.up === b.down))
    fail(line, 'Use one contracted index between the factors, or write outer(x,f) for a free pair.')
  if (a.kind === 'vector' && b.kind === 'covector') return { op: 'outer' as const, args }
  if (!a.down || a.down !== b.up)
    fail(
      line,
      'Contract the lower index of the first factor with the same upper index of the second.',
    )
  const op: Op =
    a.kind === 'map' ? (b.kind === 'map' ? 'compose' : 'apply') : b.kind === 'map' ? 'pull' : 'pair'
  return { op, args }
}
