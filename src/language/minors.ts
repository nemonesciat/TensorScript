import { scalarDomain } from './scalars.ts'
import { dimensions, type Node, type Program, type Op } from './types.ts'
export function isMinor(op: Op) {
  return op === 'det' || op === 'minor' || op === 'adjugate'
}

// Expand along the first remaining row. Cache ordered submatrices, including
// the empty determinant needed by the adjugate in dimension one.
export function minors<T>(
  node: Node,
  data: T[],
  [m, n]: [number, number],
  one: T,
  neg: (x: T) => T,
  mul: (x: T, y: T) => T,
  add: (x: T, y: T) => T,
) {
  const cache = new Map<string, T>()
  function det(rows: number[], cols: number[]): T {
    if (!rows.length) return one
    if (rows.length === 1) return data[rows[0] * n + cols[0]]
    const key = rows.join(',') + ';' + cols.join(',')
    if (cache.has(key)) return cache.get(key)!
    const rest = rows.slice(1)
    const value = cols
      .map((col, k) => {
        const term = mul(
          data[rows[0] * n + col],
          det(
            rest,
            cols.filter((c) => c !== col),
          ),
        )
        return k % 2 ? neg(term) : term
      })
      .reduce((x, y) => add(x, y))
    cache.set(key, value)
    return value
  }
  const rows = Array.from({ length: m }, (_, i) => i),
    cols = Array.from({ length: n }, (_, i) => i)
  if (node.selection) return [det(node.selection.rows, node.selection.cols)]
  if (node.op === 'det') return [det(rows, cols)]
  return data.map((_, k) => {
    const i = Math.floor(k / n),
      j = k % n
    const cofactor = det(
      rows.filter((r) => r !== j),
      cols.filter((c) => c !== i),
    )
    return (i + j) % 2 ? neg(cofactor) : cofactor
  })
}

export function leanMinors(p: Program, node: Node, data: string[], charge: (size: number) => void) {
  function term(s: string) {
    charge(s.length)
    return s
  }
  return minors(
    node,
    data,
    dimensions(
      p,
      p.nodes.find((v) => v.name === node.args[0])!,
    ),
    '(1 : ' + scalarDomain(p) + ')',
    (x) => term('(-' + x + ')'),
    (x, y) => term('(' + x + ' * ' + y + ')'),
    (x, y) => term('(' + x + ' + ' + y + ')'),
  )
}
