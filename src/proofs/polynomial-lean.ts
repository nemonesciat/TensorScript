import { scalarDomain, dimensions, literal, sizesOf, coordinates, type Node } from '../core.ts'
import { algebra } from '../algebra.ts'
import { polynomialProgram } from './conformance.ts'
import { isMinor, leanMinors } from '../language/minors.ts'
import { fail } from '../language/types.ts'

// Expand the original graph independently of polynomial normalization.
// Bound both eager products and duplication when a shared subexpression is inlined.
export function polynomialLean(source: string) {
  const p = polynomialProgram(source)
  const domain = scalarDomain(p)
  // Reject identically false premises before asking Lean for a conditional theorem.
  if (p.nodes.some((n) => n.nonzeroLine)) algebra(p)
  const inputs: string[] = [],
    premises: string[] = [],
    lines = ['namespace TensorScriptPolynomial']
  const expressions = new Map<string, string[]>()
  let remaining = 120000
  function charge(cost: number) {
    remaining -= cost
    if (remaining < 0) throw Error('Split the claim into smaller Lean obligations.')
  }
  function sum(terms: string[]) {
    return '(' + terms.join(' + ') + ')'
  }
  function product(n: Node, offset: number) {
    const [a, b] = n.args.map((k) => expressions.get(k)!)
    if (n.extension && literal(n.op)) return '((' + n.args[offset] + ' : Int) : Rat)'
    if (literal(n.op)) return '(' + n.args[offset] + ' : ' + domain + ')'
    if (n.op === 'symbol') {
      const id = '_x' + inputs.length
      if (inputs.length >= 100) fail(n.line, 'Use at most 100 symbolic components for Lean.')
      const tuple = coordinates(sizesOf(p, n), offset).map((i) => i + 1)
      lines.push('-- ' + id + ' = ' + n.name + '[' + tuple.join(',') + '] (line ' + n.line + ')')
      inputs.push('(' + id + ' : ' + (n.extension ?? domain) + ')')
      return n.extension ? '(' + id + ' : Rat)' : id
    }
    if (n.op === 'div') {
      const divisor = p.nodes.find((x) => x.name === n.args[1])!
      if (!divisor.nonzeroLine && (!literal(divisor.op) || divisor.args[0] === '0'))
        fail(
          n.line,
          'Lean polynomial export needs a nonzero literal divisor or assume nonzero on the divisor.',
        )
      return '(' + a[0] + ' / ' + b[0] + ')'
    }
    if (n.op === 'copy' || n.op === 'asRow' || n.op === 'asColumn') return a[offset]
    if (n.op === 'add' || n.op === 'sub')
      return '(' + a[offset] + (n.op === 'add' ? ' + ' : ' - ') + b[offset] + ')'
    if (n.op === 'trace') {
      const size = Math.sqrt(a.length)
      return sum(Array.from({ length: size }, (_, k) => a[k * (size + 1)]))
    }
    if (n.op === 'ord' || n.op === 'primePart')
      fail(n.line, 'Valuations are outside polynomial algebra.')
    const parts: string[] = []
    if (n.wire) {
      const w = n.wire
      const tuple = coordinates(w.sizes.slice(0, w.free), offset)
      function contract(axis: number) {
        if (axis < w.sizes.length) {
          for (let j = 0; j < w.sizes[axis]; j++) {
            tuple[axis] = j
            contract(axis + 1)
          }
          return
        }
        const factors = w.inputs.map((slots, i) => {
          let index = 0
          for (const s of slots) index = index * w.sizes[s] + tuple[s]
          return expressions.get(n.args[i])![index]
        })
        const term = factors.join(' * ')
        charge(term.length)
        parts.push(term)
      }
      contract(w.free)
    } else {
      const [rows, cols] = dimensions(p, n)
      const width = a.length / rows
      for (let k = 0; k < width; k++)
        parts.push(a[Math.floor(offset / cols) * width + k] + ' * ' + b[k * cols + (offset % cols)])
    }
    return sum(parts)
  }
  for (const n of p.nodes) {
    const shape = sizesOf(p, n)
    const entries = isMinor(n.op)
      ? leanMinors(p, n, expressions.get(n.args[0])!, charge)
      : Array.from({ length: shape.reduce((a, b) => a * b, 1) }, (_, i) => {
          const term = product(n, i)
          charge(term.length)
          return term
        })
    expressions.set(n.name, entries)
    if (n.nonzeroLine) {
      lines.push('-- nonzero ' + n.name + ' (line ' + n.nonzeroLine + ')')
      premises.push('(h' + premises.length + ' : ' + entries[0] + ' ≠ 0)')
    }
    for (const { i, j, sign } of n.swaps ?? [])
      entries.forEach((x, k) => {
        const tuple = coordinates(shape, k)
        ;[tuple[i], tuple[j]] = [tuple[j], tuple[i]]
        const other = tuple.reduce((offset, t, d) => offset * shape[d] + t, 0)
        if (other > k || (other === k && sign === 1)) return
        premises.push(
          '(h' +
            premises.length +
            ' : ' +
            x +
            ' = ' +
            (sign === 1 ? '' : '-') +
            entries[other] +
            ')',
        )
      })
  }
  const binders = inputs.join(' ') + ' ' + premises.join(' ')
  for (const [index, c] of p.checks.entries()) {
    const left = expressions.get(c.left)!,
      right = expressions.get(c.right)
    lines.push('-- Source line ' + c.line)
    left.forEach((v, i) => {
      const statement =
        'theorem claim' +
        (index + 1) +
        '_' +
        i +
        ' ' +
        binders +
        ' : ' +
        v +
        ' = ' +
        (right ? right[i] : '(0 : ' + domain + ')') +
        // Remove zero and unit factors in sparse integer matrix products before ring search.
        (domain === 'Int' && v.includes('(0 : Int)')
          ? ' := by first | (simp <;> grind) | grind'
          : ' := by grind')
      charge(statement.length)
      lines.push(statement)
    })
  }
  return lines.concat('end TensorScriptPolynomial', '').join('\n')
}
