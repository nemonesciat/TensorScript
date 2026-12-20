import { graphJets } from './sculpt.ts'
import { type Frame, tensor, inverseMetric, contract, changeIndex } from './slots.ts'
import { jet } from './jets.ts'

export function manifold(frame: Frame, formulas: string[], point: number[]) {
  return modelAt({ frame, formulas, point })
}
export function metricJets(field: MetricField, point: number[]) {
  const { frame, formulas, heights } = field
  const n = frame.coordinates.length
  if (point.length !== n || !point.every(Number.isFinite))
    throw Error('Supply one finite value per coordinate.')
  if (heights) return graphJets(heights, point)
  if (formulas.length !== n * n) throw Error('Supply a square metric in row-major order.')
  return formulas.map((s) => jet(s, frame.coordinates, point))
}
export function modelAt(field: MetricField, point = field.point) {
  const { frame } = field,
    n = frame.coordinates.length,
    fields = metricJets(field, point)
  const lo = { frame, dual: true },
    up = { frame, dual: false }
  const g = tensor(
      [lo, lo],
      fields.map((x) => x.v),
    ),
    inverse = inverseMetric(g)
  for (let a = 0; a < n; a++)
    for (let b = 0; b < a; b++) {
      const x = fields[a * n + b],
        y = fields[b * n + a]
      if ([...x.d, ...x.h].some((v, i) => v !== [...y.d, ...y.h][i]))
        throw Error('Metric derivatives must be symmetric.')
    }
  const axes = Array.from({ length: n }, (_, i) => i)
  const sum = (f: (i: number) => number) => axes.reduce((v, i) => v + f(i), 0)
  const components = (k: number, f: (...idx: number[]) => number) =>
    Array.from({ length: n ** k }, (_, i) =>
      f(...Array.from({ length: k }, (_, j) => Math.floor(i / n ** (k - j - 1)) % n)),
    )
  const inv = (i: number, j: number) => inverse.data[i * n + j]
  const dg = (i: number, j: number, k: number, d?: number) =>
    d === undefined ? fields[i * n + j].d[k] : fields[i * n + j].h[k * n + d]
  const first = (a: number, b: number, c: number, d?: number) =>
    (dg(a, c, b, d) + dg(a, b, c, d) - dg(b, c, a, d)) / 2
  const gamma = components(3, (a, b, c) => sum((i) => inv(a, i) * first(i, b, c)))
  const G = (a: number, b: number, c: number) => gamma[(a * n + b) * n + c]
  // Differentiate g Γ = Γ(first kind) to avoid numerical differencing.
  function curvature() {
    const derivative = components(4, (a, b, c, d) =>
      sum((i) => inv(a, i) * (first(i, b, c, d) - sum((j) => dg(i, j, d) * G(j, b, c)))),
    )
    const D = (a: number, b: number, c: number, d: number) =>
      derivative[((a * n + b) * n + c) * n + d]
    const R = tensor(
      [up, lo, lo, lo],
      components(
        4,
        (a, b, c, d) =>
          D(a, b, d, c) -
          D(a, b, c, d) +
          sum((i) => G(a, c, i) * G(i, b, d) - G(a, d, i) * G(i, b, c)),
      ),
    )
    const Ric = contract(R, 1, 3)
    const scalar = contract(changeIndex(Ric, g, 1, true), 1, 2)
    const einstein = tensor(
      [lo, lo],
      Ric.data.map((x, i) => x - 0.5 * scalar.data[0] * g.data[i]),
    )
    function weyl() {
      if (n < 3) throw Error('Weyl decomposition requires at least three dimensions.')
      const cov = changeIndex(R, g, 1, false)
      const metric = (a: number, b: number) => g.data[a * n + b],
        r = (a: number, b: number) => Ric.data[a * n + b]
      const correction = components(
        4,
        (a, b, c, d) =>
          (metric(a, c) * r(b, d) -
            metric(a, d) * r(b, c) -
            metric(b, c) * r(a, d) +
            metric(b, d) * r(a, c) -
            (scalar.data[0] / (n - 1)) *
              (metric(a, c) * metric(b, d) - metric(a, d) * metric(b, c))) /
          (n - 2),
      )
      return tensor(
        [lo, lo, lo, lo],
        cov.data.map((x, i) => x - correction[i]),
      )
    }
    return { R, Ric, scalar, einstein, weyl }
  }
  const connection = tensor([up, lo, lo], gamma)
  return { g, inverse, connection, curvature }
}

export type MetricField = { frame: Frame; formulas: string[]; point: number[]; heights?: number[] }

// Coupled RK4 integration of a geodesic and a vector parallel along it.
function integrate(
  field: MetricField,
  velocity: number[],
  vector: number[],
  duration: number,
  steps: number,
  radius?: number,
) {
  const { frame, formulas, point } = field,
    n = point.length
  if (
    !Number.isInteger(steps) ||
    steps < 1 ||
    steps > 512 ||
    velocity.length !== n ||
    vector.length !== n ||
    ![...velocity, ...vector, duration].every(Number.isFinite)
  )
    throw Error('Check initial vectors, duration and 1–512 steps.')
  const h = duration / steps
  let state = [...point, ...velocity, ...vector]
  const offset = (x: number[], dx: number[], scale: number) => x.map((v, i) => v + dx[i] * scale)
  const sample = (y: number[]) => modelAt(field, y.slice(0, n))
  function impose(y: number[], s: number) {
    if (radius === undefined) return y
    const z = y.slice()
    z[0] = point[0] + radius * (Math.cos(s) - 1)
    z[1] = point[1] + radius * Math.sin(s)
    z[n] = -radius * Math.sin(s)
    z[n + 1] = radius * Math.cos(s)
    return z
  }
  function rhs(y: number[], s: number) {
    y = impose(y, s)
    const gamma = sample(y).connection.data
    const x = y.slice(n, 2 * n)
    function transport(w: number[]) {
      const a = Array<number>(n).fill(0)
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++)
          for (let k = 0; k < n; k++) a[i] -= gamma[(i * n + j) * n + k] * x[j] * w[k]
      return a
    }
    return [
      ...x,
      ...(radius === undefined ? transport(x) : Array(n).fill(0)),
      ...transport(y.slice(2 * n)),
    ]
  }
  const samples = []
  for (let i = 0; i <= steps; i++) {
    state = impose(state, i * h)
    const { g } = sample(state)
    const norm = (x: number[]) =>
      g.data.reduce((s, a, k) => s + a * x[Math.floor(k / n)] * x[k % n], 0)
    const v = state.slice(n, 2 * n),
      w = state.slice(2 * n)
    const speed2 = norm(v),
      parallel2 = norm(w)
    if (![speed2, parallel2].every(Number.isFinite))
      throw Error('Trajectory diverged. Shorten the interval.')
    samples.push({ s: i * h, point: state.slice(0, n), velocity: v, vector: w, speed2, parallel2 })
    if (i === steps) break
    const a = rhs(state, i * h),
      b = rhs(offset(state, a, h / 2), (i + 0.5) * h),
      c = rhs(offset(state, b, h / 2), (i + 0.5) * h),
      d = rhs(offset(state, c, h), (i + 1) * h)
    state = state.map((v, k) => v + (h * (a[k] + 2 * b[k] + 2 * c[k] + d[k])) / 6)
  }
  return samples
}
export function geodesic(
  field: MetricField,
  velocity: number[],
  vector: number[],
  duration: number,
  steps = 64,
) {
  return integrate(field, velocity, vector, duration, steps)
}
export function parallelLoop(field: MetricField, vector: number[], radius: number, steps = 128) {
  if (!Number.isFinite(radius) || radius <= 0) throw Error('Choose a positive coordinate radius.')
  return integrate(
    field,
    field.point.map(() => 0),
    vector,
    2 * Math.PI,
    steps,
    radius,
  )
}
