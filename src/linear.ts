import { compile, dimensions, evaluate, slotsOf, scalarDomain } from './core.ts'
import { exact, plus, times, divide, oversized, type Exact } from './language/scalars.ts'

// Reduce [A | I | b]. Keeping the row transformation E gives a checkable
// witness EA = R and, for inconsistent systems, a separating covector.
export function linearReport(source: string, name: string, rhs?: string) {
  const p = compile(source),
    a = p.nodes.find((x) => x.name === name),
    b = p.nodes.find((x) => x.name === rhs)
  if (scalarDomain(p) !== 'Rat') throw Error('Row reduction requires domain Rat.')
  if (a?.kind !== 'map') throw Error('Choose a linear map.')
  if (rhs !== undefined && (b?.kind !== 'vector' || slotsOf(b).upper !== slotsOf(a).upper))
    throw Error('Choose a vector in the target space.')
  const { values } = evaluate(p),
    [m, n] = dimensions(p, a)
  const original = values[name]
  const rows = Array.from({ length: m }, (_, i): Exact[] => [
    ...original.slice(i * n, (i + 1) * n).map(exact),
    ...Array.from({ length: m }, (_, j) => (i === j ? 1n : 0n)),
    ...(b ? [exact(values[b.name][i])] : []),
  ])
  // Track E⁻¹ by the corresponding inverse column operations.
  const undo: Exact[][] = rows.map((row) => row.slice(n, n + m))
  const pivots: number[] = []
  for (let j = 0; j < n; j++) {
    const r = pivots.length
    const k = rows.findIndex((row, i) => i >= r && row[j] !== 0n)
    if (k < 0) continue
    ;[rows[r], rows[k]] = [rows[k], rows[r]]
    for (const row of undo) [row[r], row[k]] = [row[k], row[r]]
    const pivot = rows[r][j]
    for (const row of undo) row[r] = times(row[r], pivot)
    rows[r] = rows[r].map((x) => divide(x, pivot, a.line))
    for (let i = 0; i < m; i++) {
      if (i === r) continue
      for (const row of undo) row[r] = plus(row[r], times(rows[i][j], row[i]))
      const factor = times(-1n, rows[i][j])
      rows[i] = rows[i].map((x, l) => plus(x, times(factor, rows[r][l])))
    }
    if (rows.concat(undo).some((row) => row.some(oversized)))
      throw Error('Row reduction exceeds 256 digits per component.')
    pivots.push(j)
  }
  const rank = pivots.length,
    columns = Array.from({ length: n }, (_, j) => j)
  const kernel = columns
    .filter((j) => !pivots.includes(j))
    .map((j) =>
      columns.map((k) => {
        const i = pivots.indexOf(k)
        return i < 0 ? (k === j ? '1' : '0') : String(times(-1n, rows[i][j]))
      }),
    )
  const transform = rows.map((row) => row.slice(n, n + m).map(String))
  const bad = rows.findIndex((row, i) => i >= rank && row[n + m] !== 0n)
  const solution = !b
    ? undefined
    : bad >= 0
      ? { status: 'inconsistent', witness: transform[bad], pairing: String(rows[bad][n + m]) }
      : {
          status: rank === n ? 'unique' : 'infinite',
          particular: columns.map((j) =>
            pivots.includes(j) ? String(rows[pivots.indexOf(j)][n + m]) : '0',
          ),
        }
  return {
    format: 'tensorscript/linear/1',
    domain: 'Rat',
    name,
    rhs,
    sourceSpace: slotsOf(a).lower,
    targetSpace: slotsOf(a).upper,
    rank,
    nullity: n - rank,
    pivots: pivots.map((j) => j + 1),
    rref: rows.map((row) => row.slice(0, n).map(String)),
    transform,
    inverseTransform: undo.map((row) => row.map(String)),
    kernel,
    image: pivots.map((j) => rows.map((_, i) => original[i * n + j])),
    solution,
  }
}
