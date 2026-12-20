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
  const names = new Map<string, string>()
  const lines = ['namespace TensorScript', '-- Concrete integer components in row-major order.']
  let budget = 12000
  for (const [i, n] of p.nodes.entries()) {
    const [r, c] = dimensions(p, n)
    const parent = (k: number, j: number) => names.get(n.args[k]) + '_' + j
    function expression(j: number) {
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
    lines.push('-- ' + n.name + ' · ' + typeName(n.slots!) + ' · source line ' + n.line)
    for (let j = 0; j < r * c; j++) {
      if (--budget < 0) throw Error('Split large calculations before exporting Lean.')
      lines.push('def n' + i + '_' + j + ' : Int := ' + expression(j))
    }
  }
  for (const [i, h] of p.checks.entries()) {
    const [r, c] = dimensions(
      p,
      p.nodes.find((n) => n.name === h.left)!,
    )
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
