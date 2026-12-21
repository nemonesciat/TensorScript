import { scalarDomain } from './language/scalars.ts'
import { isMinor, leanMinors } from './language/minors.ts'
import { local } from './language/local.ts'
import { executeValidated } from './language/runtime.ts'
import { dimensions, literal, type Program, typeName } from './language/types.ts'
import { offsets } from './language/wire.ts'
import { factors } from './language/runtime.ts'

// Expand component expressions, never their computed answers. Use a balanced
// sum so the elaborator does not need a deeply nested addition chain.
function sum(xs: string[]): string {
  if (xs.length === 1) return xs[0]
  const k = Math.floor(xs.length / 2)
  return '(' + sum(xs.slice(0, k)) + ' + ' + sum(xs.slice(k)) + ')'
}
export function emitComponents(p: Program) {
  const values = executeValidated(p).values
  const names = new Map<string, string>()
  const domain = scalarDomain(p)
  const lines = [
    'namespace TensorScript',
    '-- Concrete ' + domain + ' components in row-major order.',
  ]
  let chars = 120000
  let budget = 12000
  for (const [i, n] of p.nodes.entries()) {
    const [r, c] = dimensions(p, n)
    const parent = (k: number, j: number) => names.get(n.args[k]) + '_' + j
    const expanded = isMinor(n.op)
      ? leanMinors(
          p,
          n,
          values[n.args[0]].map((_, k) => parent(0, k)),
          (size) => {
            if ((chars -= size) < 0) throw Error('Split the Lean expansion.')
          },
        )
      : undefined
    function expression(j: number) {
      if (expanded) return expanded[j]
      if (n.op === 'ord' || n.op === 'primePart') {
        const x = parent(0, 0),
          prime = parent(1, 0)
        const e = local(BigInt(values[n.args[0]][0]), BigInt(values[n.args[1]][0]), n.line).ord
        lines.push(
          'theorem localCert' +
            i +
            ' : (' +
            [2, 3, 5, 7].map((k) => prime + ' = ' + k).join(' ∨ ') +
            ') ∧ ' +
            x +
            ' % (' +
            prime +
            ' ^ (' +
            e +
            ' : Nat)) = 0 ∧ ' +
            x +
            ' % (' +
            prime +
            ' ^ (' +
            (e + 1n) +
            ' : Nat)) ≠ 0 := by decide +kernel',
        )
        return n.op === 'ord' ? String(e) : prime + ' ^ (' + e + ' : Nat)'
      }
      if (n.op === 'div') {
        const divisor = parent(1, 0)
        lines.push('theorem nonzero' + i + ' : ' + divisor + ' ≠ 0 := by decide +kernel')
        return parent(0, 0) + ' / ' + divisor
      }
      if (n.extension) return '((' + n.args[j] + ' : Int) : Rat)'
      if (literal(n.op)) return n.args[j]
      if (n.op === 'add' || n.op === 'sub')
        return parent(0, j) + (n.op === 'add' ? ' + ' : ' - ') + parent(1, j)
      if (['copy', 'asRow', 'asColumn'].includes(n.op)) return parent(0, j)
      if (n.op === 'trace') {
        const d = dimensions(
          p,
          p.nodes.find((a) => a.name === n.args[0])!,
        )[0]
        return sum(Array.from({ length: d }, (_, k) => parent(0, k * (d + 1))))
      }
      const terms: string[] = []
      const inner = n.wire
        ? 0
        : dimensions(
            p,
            p.nodes.find((a) => a.name === n.args[0])!,
          )[1]
      for (const indices of n.wire ? offsets(n.wire, j) : factors(j, c, inner)) {
        budget -= indices.length
        if (budget < 0) throw Error('Split large calculations before exporting Lean.')
        terms.push(indices.map((v, k) => parent(k, v)).join(' * '))
      }
      return sum(terms)
    }
    names.set(n.name, 'n' + i)
    lines.push(
      '-- ' +
        n.name +
        ' · ' +
        (n.kind === 'scalar' ? domain : typeName(n.slots!)) +
        ' · source line ' +
        n.line +
        (n.origin ? ' · ' + n.origin.id + ' line ' + n.origin.step : ''),
    )
    for (let j = 0; j < r * c; j++) {
      if (--budget < 0) throw Error('Split large calculations before exporting Lean.')
      lines.push('def n' + i + '_' + j + ' : ' + domain + ' := ' + expression(j))
    }
    if (n.nonzeroLine)
      lines.push('theorem assumption' + i + ' : n' + i + '_0 ≠ 0 := by decide +kernel')
  }
  for (const [i, h] of p.checks.entries()) {
    const [r, c] = dimensions(
      p,
      p.nodes.find((n) => n.name === h.left)!,
    )

    if (h.quantifier === 'exists') {
      const j = values[h.left].findIndex((v, k) => v === values[h.right][k])
      if (j < 0) throw Error('No witness for line ' + h.line + '.')
      lines.push(
        '-- Witness at zero-based offset ' + j,
        'theorem witness' +
          (i + 1) +
          ' : ' +
          names.get(h.left) +
          '_' +
          j +
          ' = ' +
          names.get(h.right) +
          '_' +
          j +
          ' := by decide +kernel',
      )
      continue
    }
    for (let j = 0; j < r * c; j++)
      lines.push(
        'theorem claim' +
          (i + 1) +
          '_' +
          j +
          ' : ' +
          names.get(h.left) +
          '_' +
          j +
          ' = ' +
          names.get(h.right) +
          '_' +
          j +
          ' := by decide +kernel',
      )
  }
  return lines.concat('end TensorScript', '').join('\n')
}
