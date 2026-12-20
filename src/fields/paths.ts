import { integratePath } from './holonomy.ts'
import { manifold, type MetricField } from './manifold.ts'
export type UV = [number, number]
export function cubic(points: UV[], i: number, t: number) {
  const [a, b, c, d] = points.slice(3 * i, 3 * i + 4),
    s = 1 - t
  const point = a.map(
    (x, j) => s * s * s * x + 3 * s * s * t * b[j] + 3 * s * t * t * c[j] + t * t * t * d[j],
  ) as UV
  const velocity = a.map(
    (x, j) => 3 * (s * s * (b[j] - x) + 2 * s * t * (c[j] - b[j]) + t * t * (d[j] - c[j])),
  ) as UV
  return { point, velocity }
}
export function along(field: MetricField, points: UV[], steps: number) {
  const n = (points.length - 1) / 3
  if (
    !Number.isInteger(n) ||
    n < 1 ||
    n > 32 ||
    !Number.isInteger(steps) ||
    steps < 4 ||
    steps > 512 ||
    n * steps > 4096 ||
    points.some((p) => p.length !== 2 || !p.every(Number.isFinite))
  )
    throw Error(
      'Use 1–32 cubic segments with 3n+1 coordinate pairs, 4–512 steps each and at most 4096 steps total.',
    )
  if (points[0].some((x, i) => x !== field.point[i]))
    throw Error('Start the curve at the metric sample.')
  const result = integratePath(field, n, steps, (i, t) => cubic(points, i, t))
  return { ...result, points, steps }
}
// Signed coordinate area by Green's formula. Three Gauss nodes integrate
// the degree-five integrand exactly up to floating point roundoff.
export function loopReading(run: ReturnType<typeof along>) {
  const { points, transport, base } = run
  const [u, v] = points[0],
    end = points.at(-1)!
  if (u !== end[0] || v !== end[1]) throw Error('Close the curve at its first coordinate pair.')
  let area = 0,
    extent = 0
  for (const [x, y] of points) extent = Math.max(extent, Math.abs(x - u), Math.abs(y - v))
  for (let i = 0; i < (points.length - 1) / 3; i++) {
    for (const k of [-1, 0, 1]) {
      const {
        point: [x, y],
        velocity: [dx, dy],
      } = cubic(points, i, 0.5 + k * Math.sqrt(0.15))
      area += (((x - u) * dy - (y - v) * dx) * (k ? 5 : 8)) / 36
    }
  }
  const [E, F, , G] = base,
    D = Math.sqrt(E * G - F * F)
  const [a, , c] = transport.data
  const angle = Math.atan2(D * c, E * a + F * c)
  const tangentArea = area * D
  if (
    !Number.isFinite(tangentArea) ||
    Math.abs(area) <= 1e-9 * extent ** 2 ||
    Math.abs(tangentArea) < 1e-12
  )
    throw Error('The signed loop area is too small or cancels. Draw a wider simple loop.')
  return { angle, tangentArea, estimate: angle / tangentArea }
}
export function gaussian(field: MetricField) {
  if (field.frame.coordinates.length !== 2) throw Error('Gaussian curvature requires a surface.')
  const m = manifold(field.frame, field.formulas, field.point)
  const [E, F, , G] = m.g.data
  if (!(E > 0 && E * G > F * F)) throw Error('Expected a positive definite surface metric.')
  return m.curvature().scalar.data[0] / 2
}
