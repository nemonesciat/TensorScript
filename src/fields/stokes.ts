import { type Poly, at } from './polynomial.ts'
export type Point = [number, number]
export type Patch = { bend: number; steps: number; vertices: Point[] }
const number = (v: string) => {
  if (
    !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(v.trim()) ||
    !Number.isFinite(+v) ||
    Math.abs(+v) > 32
  )
    throw Error('Use finite patch parameters of magnitude at most 32.')
  return +v
}
export function patch(body: string): Patch {
  const [options, ...points] = body.split(';').map((row) => row.split(',').map(number))
  const [bend, steps] = options
  if (
    options.length !== 2 ||
    !Number.isInteger(steps) ||
    steps < 1 ||
    steps > 24 ||
    points.length < 3 ||
    points.length > 32 ||
    points.some((p) => p.length !== 2)
  )
    throw Error('Expected bend, subdivisions (1–24) and 3–32 planar vertices.')
  return { bend, steps, vertices: points as Point[] }
}
// Pull back to the graph z=b(x²+y²). The order of a two-form is xy,xz,yz.
export function lift([x, y]: Point, b: number) {
  return [x, y, b * (x * x + y * y)]
}
export function pulled(alpha: Poly[], beta: Poly[], bend: number, p: Point) {
  const q = lift(p, bend),
    zx = 2 * bend * p[0],
    zy = 2 * bend * p[1]
  const [a, b, c] = alpha.map((f) => at(f, q)),
    [u, v, w] = beta.map((f) => at(f, q))
  return [a + c * zx, b + c * zy, u + v * zy - w * zx]
}
// Integrate each lifted edge by midpoint samples and each oriented fan
// triangle by the centroid rule on a uniform triangular subdivision.
export function integrate(alpha: Poly[], beta: Poly[], { vertices, bend, steps: n }: Patch) {
  const edges = vertices.map(([x, y], i) => {
    const [u, v] = vertices[(i + 1) % vertices.length]
    let line = 0,
      flux = 0
    const cell = (j: number, k: number) => {
      const p: Point = [(x * j + u * k) / n, (y * j + v * k) / n]
      flux += pulled(alpha, beta, bend, p)[2]
    }
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n
      const [a, b] = pulled(alpha, beta, bend, [x + (u - x) * t, y + (v - y) * t])
      line += (a * (u - x) + b * (v - y)) / n
      for (let k = 0; k < n - j; k++) {
        cell(j + 1 / 3, k + 1 / 3)
        if (j + k < n - 1) cell(j + 2 / 3, k + 2 / 3)
      }
    }
    return { line, flux: (flux * (x * v - y * u)) / (2 * n * n) }
  })
  const circulation = edges.reduce((a, e) => a + e.line, 0),
    surface = edges.reduce((a, e) => a + e.flux, 0),
    gap = circulation - surface
  if (![circulation, surface, gap].every(Number.isFinite)) throw Error('Nonfinite integral.')
  return { edges, circulation, surface, gap }
}
