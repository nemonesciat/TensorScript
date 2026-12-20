import { type Poly, minus, plus, parsePoly, multiplyPoly } from './polynomial.ts'
type Form = { kind: string; values: Poly[] }
function degree(a: Form) {
  if (a.kind === 'scalar') return 0
  if (!/^form[123]$/.test(a.kind)) throw Error('Expected a differential form or scalar.')
  return Number(a.kind.slice(-1))
}
const kind = (k: number) => (k ? 'form' + k : 'scalar')
// Bit i denotes the i-th covector. In dimensions 2 and 3 increasing masks
// within each grade follow the compiler's lexicographic component order.
function masks(n: number, k: number) {
  return Array.from({ length: 1 << n }, (_, i) => i).filter(
    (x) => x.toString(2).replaceAll('0', '').length === k,
  )
}
function odd(a: number, b: number) {
  let parity = 0
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < i; j++) if (a & (1 << i) && b & (1 << j)) parity ^= 1
  return parity
}
export function exterior(op: string, vars: string[], a: Form, b?: Form): Form {
  const n = vars.length
  if (op === 'flat' || op === 'sharp') {
    if (a.kind !== (op === 'flat' ? 'vector' : 'form1'))
      throw Error('flat takes a vector and sharp takes a one-form.')
    return { kind: op === 'flat' ? 'form1' : 'vector', values: a.values }
  }
  const k = degree(a),
    out = b ? k + degree(b) : n - k
  if (out > n) throw Error('Wedge degree exceeds the chart dimension.')
  const basis = masks(n, out),
    zero = parsePoly('0', vars),
    values = basis.map(() => zero)
  masks(n, k).forEach((x, i) => {
    if (!b) {
      const y = ((1 << n) - 1) ^ x
      values[basis.indexOf(y)] = odd(x, y) ? minus(zero, a.values[i]) : a.values[i]
      return
    }
    masks(n, out - k).forEach((y, j) => {
      if (x & y) return
      const p = basis.indexOf(x | y)
      values[p] = (odd(x, y) ? minus : plus)(values[p], multiplyPoly(a.values[i], b.values[j]))
    })
  })
  return { kind: kind(out), values }
}
