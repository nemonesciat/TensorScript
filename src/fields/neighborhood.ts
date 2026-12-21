import { modelAt, geodesic, type MetricField } from './manifold.ts'
import { normalJets, jacobiSeries } from './normal-jets.ts'

const tau = 2 * Math.PI
export const isNeighborhood = (s: string) => /^\s*neighborhood\s+[A-Za-z]\w*\s*\(/m.test(s)
export function neighborhoodPlan(source: string) {
  const lines = source
    .trim()
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean)
  const head = /^neighborhood\s+([A-Za-z]\w*)\(([A-Za-z]\w*),\s*([A-Za-z]\w*)\)$/.exec(lines[0])
  if (
    source.length > 4096 ||
    lines.length !== 7 ||
    !head ||
    head[2] === head[3] ||
    head.slice(2).some((x) => ['sin', 'cos', 'exp', 'pi'].includes(x))
  )
    throw Error('Use neighborhood Name(x,y) and six settings.')
  function get(i: number, key: string) {
    const [left, right, ...extra] = lines[i].split('=')
    if (left.trim() !== key || !right?.trim() || extra.length)
      throw Error('Expected ' + key + ' on line ' + (i + 1))
    return right.trim()
  }
  const metric = get(1, 'metric'),
    raw = get(2, 'center').split(','),
    center = raw.map(Number)
  if (raw.length !== 2 || raw.some((x) => !x.trim()) || !center.every((x) => Math.abs(x) <= 1000))
    throw Error('Use two finite center coordinates within ±1000.')
  const formulas = metric.split(';').map((x) => x.trim())
  const kind = metric === 'sphere' ? 'sphere' : metric === 'disk' ? 'disk' : 'chart'
  if (kind === 'chart' && (formulas.length !== 3 || formulas.some((x) => !x || x.length > 160)))
    throw Error('Use sphere, disk or g11; g12; g22.')
  if (kind === 'sphere' && Math.abs(center[1]) > Math.PI / 2)
    throw Error('Sphere uses longitude and latitude in radians.')
  if (kind === 'disk' && Math.hypot(...center) >= 1)
    throw Error('Center must lie inside the unit disk.')
  const radius = Number(get(3, 'radius')),
    rays = Number(get(4, 'rays')),
    steps = Number(get(5, 'steps')),
    order = Number(get(6, 'order'))
  if (!(
    radius >= 0.001 &&
    radius <= 6 &&
    Number.isInteger(rays) &&
    rays >= 8 &&
    rays <= 96 &&
    Number.isInteger(steps) &&
    steps >= 12 &&
    steps <= 128 &&
    Number.isInteger(order) &&
    order >= 1 &&
    order <= 7
  ))
    throw Error('Use radius 0.001–6, 8–96 rays, 12–128 steps and order 1–7.')
  return { name: head[1], vars: head.slice(2), kind, metric, center, radius, rays, steps, order }
}
type Plan = ReturnType<typeof neighborhoodPlan>
export function neighborhoodSource(p: Plan) {
  return [
    'neighborhood ' + p.name + '(' + p.vars.join(',') + ')',
    'metric = ' + p.metric,
    'center = ' + p.center.join(','),
    'radius = ' + p.radius,
    'rays = ' + p.rays,
    'steps = ' + p.steps,
    'order = ' + p.order,
  ].join('\n')
}
function fieldAt(p: Plan): MetricField {
  const [a, b, d] = p.metric.split(';').map((s) => s.trim())
  return {
    frame: { name: p.name, coordinates: p.vars, orientation: 1 },
    formulas: [a, b, b, d],
    point: p.center,
  }
}
function basis(g: number[]) {
  const x = Math.sqrt(g[0]),
    y = g[1] / x,
    z = Math.sqrt(g[3] - y * y)
  if (!(x > 0 && z > 0)) throw Error('A positive definite metric is required.')
  return (a: number, b: number) => [(a - (y * b) / z) / x, b / z]
}
export function sphereFrame([x, y]: number[]) {
  return [
    [Math.cos(y) * Math.cos(x), Math.cos(y) * Math.sin(x), Math.sin(y)],
    [-Math.sin(x), Math.cos(x), 0],
    [-Math.sin(y) * Math.cos(x), -Math.sin(y) * Math.sin(x), Math.cos(y)],
  ]
}
// (z + a)/(1 + conjugate(a) z) is an isometry of the Poincaré disk.
function translate([a, b]: number[], x: number, y: number) {
  const u = 1 + a * x + b * y,
    v = a * y - b * x,
    d = u * u + v * v
  return [((x + a) * u + (y + b) * v) / d, ((y + b) * u - (x + a) * v) / d]
}
function exactPoint(p: Plan, r: number, c: number, s: number) {
  if (p.kind === 'disk') return translate(p.center, c * Math.tanh(r / 2), s * Math.tanh(r / 2))
  const [o, e, n] = sphereFrame(p.center)
  return o.map((v, i) => v * Math.cos(r) + (e[i] * c + n[i] * s) * Math.sin(r))
}
function validate(x: { speed2: number; parallel2: number }) {
  if (Math.max(Math.abs(x.speed2 - 1), Math.abs(x.parallel2 - 1)) > 1e-4)
    throw Error('Frame drift. Shorten the radius or increase steps.')
}
function chartRay(
  field: MetricField,
  frame: ReturnType<typeof basis>,
  r: number,
  c: number,
  s: number,
  steps: number,
) {
  const path = geodesic(field, frame(c, s), frame(-s, c), r, steps * 2)
  const K = path.map((q) => {
    validate(q)
    const m = modelAt(field, q.point)
    basis(m.g.data)
    return m.curvature().scalar.data[0] / 2
  })
  const h = r / steps
  let j = 0,
    v = 1
  const samples = [{ point: field.point, r: 0, j, K: K[0] }]
  for (let i = 0; i < steps; i++) {
    const k = 2 * i,
      a = -K[k] * j,
      b = v + (h * a) / 2,
      d = -K[k + 1] * (j + (h * v) / 2),
      e = v + (h * d) / 2,
      f = -K[k + 1] * (j + (h * b) / 2),
      g = v + h * f,
      l = -K[k + 2] * (j + h * e)
    j += (h * (v + 2 * b + 2 * e + g)) / 6
    v += (h * (a + 2 * d + 2 * f + l)) / 6
    if (![j, v].every(Number.isFinite)) throw Error('Jacobi field overflow.')
    samples.push({ point: path[k + 2].point, r: h * (i + 1), j, K: K[k + 2] })
  }
  return { samples, end: path.at(-1)! }
}
// Exponential coordinates are lengths in the orthonormal starting frame.
export function exponential(p: Plan, [x, y]: number[]) {
  const r = Math.hypot(x, y)
  if (!Number.isFinite(r) || r > 6.0000001)
    throw Error('Use a finite vector of length at most six.')
  const c = r ? x / r : 1,
    s = r ? y / r : 0
  if (p.kind !== 'chart') return exactPoint(p, r, c, s)
  const f = fieldAt(p)
  return chartRay(f, basis(modelAt(f).g.data), r, c, s, p.steps).end.point
}
// A local inverse only. For custom charts Newton shooting uses the terminal
// radial velocity and transverse Jacobi vector as columns of the differential.
export function logarithm(p: Plan, target: number[]) {
  if (target.length !== (p.kind === 'sphere' ? 3 : 2) || !target.every(Number.isFinite))
    throw Error('Invalid target coordinates.')
  if (p.kind === 'sphere') {
    if (Math.abs(Math.hypot(...target) - 1) > 1e-7) throw Error('Use a unit sphere target.')
    const [o, e, n] = sphereFrame(p.center).map((a) => a.reduce((v, x, i) => v + x * target[i], 0))
    const l = Math.hypot(e, n)
    if (l < 1e-10) return o < 0 ? null : [0, 0]
    const k = Math.atan2(l, o) / l
    return [k * e, k * n]
  }
  if (p.kind === 'disk') {
    if (Math.hypot(...target) >= 1) throw Error('Use an interior disk target.')
    const z = translate(
        p.center.map((x) => -x),
        target[0],
        target[1],
      ),
      l = Math.hypot(...z)
    return l ? z.map((x) => (x * 2 * Math.atanh(l)) / l) : z
  }
  const f = fieldAt(p),
    g = modelAt(f).g.data,
    frame = basis(g)
  const dx = target[0] - p.center[0],
    dy = target[1] - p.center[1]
  let x = (g[0] * dx + g[1] * dy) / Math.sqrt(g[0]),
    y = dy / frame(0, 1)[1]
  for (let i = 0; i < 10; i++) {
    const r = Math.hypot(x, y)
    if (r < 1e-12) return Math.hypot(dx, dy) < 1e-10 ? [0, 0] : null
    if (r > 6.0000001) return null
    const c = x / r,
      s = y / r,
      { samples, end } = chartRay(f, frame, r, c, s, p.steps)
    const u = target[0] - end.point[0],
      v = target[1] - end.point[1],
      [a, b] = end.velocity,
      [m, n] = end.vector
    const det = a * n - b * m,
      j = samples.at(-1)!.j
    if (Math.abs(j / r) < 1e-7) return null
    if (Math.hypot(u, v) < 1e-9) return [x, y]
    const dr = (n * u - m * v) / det,
      dt = ((a * v - b * u) * r) / (det * j)
    x += c * dr - s * dt
    y += s * dr + c * dt
  }
  return null
}
export function predict(coefficients: number[], r: number, order: number) {
  return coefficients.slice(0, order + 1).reduceRight((s, x) => s * r + x, 0)
}
// Pull back the metric by exp in Cartesian normal coordinates (Gauss lemma).
export function normalMetric(angle: number, r: number, j: number) {
  const c = Math.cos(angle),
    s = Math.sin(angle),
    k = r ? (j / r) ** 2 : 1
  return [c * c + k * s * s, (1 - k) * c * s, (1 - k) * c * s, s * s + k * c * c]
}
export function neighborhood(source: string) {
  const plan = neighborhoodPlan(source),
    { radius, rays, steps, kind, order } = plan
  const field = fieldAt(plan)
  const frame = kind === 'chart' ? basis(modelAt(field).g.data) : undefined
  const jets = frame ? normalJets(field) : undefined
  const fan = Array.from({ length: rays }, (_, index) => {
    const angle = (tau * index) / rays,
      c = Math.cos(angle),
      s = Math.sin(angle),
      K = kind === 'sphere' ? 1 : -1
    const curvature = jets && frame ? jets(frame(c, s)) : [K, 0, 0, 0, 0]
    const coefficients = jacobiSeries(curvature)
    const samples = frame
      ? chartRay(field, frame, radius, c, s, steps).samples
      : Array.from({ length: steps + 1 }, (_, i) => {
          const r = (radius * i) / steps
          return { r, point: exactPoint(plan, r, c, s), j: K === 1 ? Math.sin(r) : Math.sinh(r), K }
        })
    let focus: number | null = null
    for (let i = 1; i < samples.length; i++) {
      const a = samples[i - 1],
        b = samples[i]
      if (i > 1 && a.j > 0 && b.j <= 0) {
        focus = a.r + ((b.r - a.r) * a.j) / (a.j - b.j)
        break
      }
    }
    if (kind === 'sphere' && radius >= Math.PI) focus = Math.PI
    return { angle, curvature, coefficients, focus, samples }
  })
  const circles = fan[0].samples.map(({ r }, i) => {
    let length = 0,
      estimate = 0,
      maxError = 0
    for (const ray of fan) {
      const { j } = ray.samples[i],
        predicted = predict(ray.coefficients, r, order)
      length += Math.abs(j)
      estimate += Math.abs(predicted)
      maxError = Math.max(maxError, Math.abs(j - predicted))
    }
    if (![length * tau, estimate * tau, maxError].every(Number.isFinite))
      throw Error('Circle overflow. Reduce the radius.')
    return { r, length: (length * tau) / rays, estimate: (estimate * tau) / rays, maxError }
  })
  return { plan, fan, circles }
}
