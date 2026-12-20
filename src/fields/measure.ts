import { inverseMetric, sameFrame, type Tensor } from './slots.ts'

// Evaluate the alternating sum directly. Dimension is at most four.
// No matrix inverse is needed for dependent vectors.
export function determinant(entries: number[], n: number): number {
  if (!Number.isInteger(n) || n < 1 || n > 4 || entries.length !== n * n)
    throw Error('Expected a square array of order 1–4.')
  if (n === 1) return entries[0]
  let d = 0
  for (let i = 0; i < n; i++) {
    const minor = entries.slice(n).filter((_, k) => k % n !== i)
    d += (i % 2 ? -1 : 1) * entries[i] * determinant(minor, n - 1)
  }
  return d
}

export function gram(g: Tensor, vectors: Tensor[]) {
  inverseMetric(g)
  const frame = g.slots[0].frame,
    n = frame.coordinates.length
  if (!vectors.length || vectors.length > n) throw Error('Supply one to ' + n + ' vectors.')
  for (const v of vectors) {
    if (
      v.unit !== '1' ||
      v.slots.length !== 1 ||
      v.slots[0].dual ||
      !sameFrame(frame, v.slots[0].frame)
    )
      throw Error('Use dimensionless vectors on ' + frame.name + '.')
  }
  const duals = vectors.map((v) =>
    v.data.map((_, i) => v.data.reduce((s, x, j) => s + g.data[i * n + j] * x, 0)),
  )
  const entries = duals.flatMap((d) =>
    vectors.map((v) => d.reduce((s, x, i) => s + x * v.data[i], 0)),
  )
  return { entries, duals, det: determinant(entries, vectors.length) }
}
