import { jet } from './jets.ts'
import { at, type Poly } from './polynomial.ts'

export function surfaceSpec(body: string) {
  const [head, ...formulas] = body.split(';').map((x) => x.trim())
  const match = head.match(/^(disk|square)\s*,\s*(\d+)\s*,\s*([+-]?1)$/)
  if (
    !match ||
    +match[2] < 2 ||
    +match[2] > 32 ||
    formulas.length !== 4 ||
    formulas.some((f) => !f || f.length > 200)
  )
    throw Error(
      'Expected disk or square, subdivisions 2–32, orientation ±1 and four formulas X; Y; Z; log scale (up to 200 characters each).',
    )
  return { domain: match[1], steps: +match[2], orientation: +match[3], formulas }
}
type Spec = ReturnType<typeof surfaceSpec>
const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0)
export function immersion(spec: Spec, u: number, v: number) {
  return spec.formulas.slice(0, 3).map((f) => jet(f, ['u', 'v'], [u, v]))
}
// The induced metric is exp(2 sigma) times the Euclidean first fundamental form.
// Evaluate in (u,v) even at the centre of a disk, avoiding a polar singularity.
export function surfaceProbe(spec: Spec, vars: string[], alpha: Poly[], beta: Poly[]) {
  return (u: number, v: number) => {
    const jets = immersion(spec, u, v),
      point = jets.map((x) => x.v),
      a = jets.map((x) => x.d[0]),
      b = jets.map((x) => x.d[1])
    const scale = Math.exp(2 * jet(spec.formulas[3], vars, point).v)
    const E = dot(a, a) * scale,
      F = dot(a, b) * scale,
      G = dot(b, b) * scale
    const minors = [a[0] * b[1] - a[1] * b[0], a[0] * b[2] - a[2] * b[0], a[1] * b[2] - a[2] * b[1]]
    const area = Math.hypot(...minors) * scale
    if (!(area > 1e-8 * Math.sqrt(E) * Math.sqrt(G)) || !(E > 0 && G > 0))
      throw Error('Degenerate or ill-conditioned surface metric at a sample.')
    const w = alpha.map((f) => at(f, point)),
      p = dot(w, a),
      q = dot(w, b)
    const flux =
      spec.orientation *
      dot(
        beta.map((f) => at(f, point)),
        minors,
      )
    const star = [
      (spec.orientation * (F * p - E * q)) / area,
      (spec.orientation * (G * p - F * q)) / area,
    ]
    const density = flux / area
    if (![E, F, G, area, p, q, ...star, flux, density].every(Number.isFinite))
      throw Error('Nonfinite surface sample.')
    return { point, metric: [E, F, F, G], area, pull: [p, q], star, flux, density }
  }
}
export type SurfaceSample = ReturnType<ReturnType<typeof surfaceProbe>>
export function integrateSurface(spec: Spec, probe: ReturnType<typeof surfaceProbe>) {
  const n = spec.steps,
    disk = spec.domain === 'disk',
    tau = 2 * Math.PI
  let area = 0,
    surface = 0,
    circulation = 0
  function cell(u: number, v: number, weight: number) {
    const s = probe(u, v)
    area += weight * s.area
    surface += weight * s.flux
  }
  function edge(u: number, v: number, du: number, dv: number) {
    const {
      pull: [p, q],
    } = probe(u, v)
    circulation += spec.orientation * (p * du + q * dv)
  }
  // Independent midpoint rules on the actual boundary and parameter interior.
  for (let j = 0; j < (disk ? 4 * n : n); j++) {
    if (disk) {
      const dt = tau / (4 * n),
        theta = (j + 0.5) * dt,
        x = Math.cos(theta),
        y = Math.sin(theta)
      edge(x, y, -y * dt, x * dt)
      for (let i = 0; i < n; i++) {
        const r = (i + 0.5) / n
        cell(r * x, r * y, (r * dt) / n)
      }
    } else {
      const h = 2 / n,
        t = -1 + (j + 0.5) * h
      edge(t, -1, h, 0)
      edge(1, t, 0, h)
      edge(t, 1, -h, 0)
      edge(-1, t, 0, -h)
      for (let i = 0; i < n; i++) cell(-1 + (i + 0.5) * h, t, h * h)
    }
  }
  const gap = circulation - surface
  if (![area, surface, circulation, gap].every(Number.isFinite))
    throw Error('Nonfinite surface integral.')
  return { area, surface, circulation, gap }
}
