import { manifold, type MetricField } from './manifold.ts'
import { jet } from './jets.ts'
import { tensor } from './slots.ts'

export function product2([a, b, c, d]: number[], [e, f, g, h]: number[]) {
  return [a * e + b * g, a * f + b * h, c * e + d * g, c * f + d * h]
}
const identity = [1, 0, 0, 1]
function map(field: MetricField, data: number[]) {
  const frame = field.frame
  return tensor(
    [
      { frame, dual: false },
      { frame, dual: true },
    ],
    data,
  )
}
// Along u=u0+s, v=v0, the columns of P solve P' = -Γ_u P.
export function parallelPath(field: MetricField, length: number, steps: number) {
  const { frame, formulas, point } = field
  if (
    frame.coordinates.length !== 2 ||
    point.length !== 2 ||
    !Number.isFinite(length) ||
    !Number.isInteger(steps) ||
    steps < 4 ||
    steps > 512
  )
    throw Error('Use a two-dimensional metric, finite interval and 4–512 steps.')
  return integratePath(field, 1, steps, (_, t) => ({
    point: [point[0] + length * t, point[1]],
    velocity: [length, 0],
  }))
}
export function integratePath(
  field: MetricField,
  segments: number,
  steps: number,
  curve: (segment: number, t: number) => { point: number[]; velocity: number[] },
) {
  const { frame, formulas } = field
  if (
    frame.coordinates.length !== 2 ||
    !Number.isInteger(segments) ||
    segments < 1 ||
    !Number.isInteger(steps) ||
    steps < 4 ||
    segments * steps > 4096
  )
    throw Error('Expected a bounded two-dimensional path.')
  const sample = (i: number, t: number) => {
    const {
      point,
      velocity: [u, v],
    } = curve(i, t)
    const m = manifold(frame, formulas, point)
    const [a, b, , d] = m.g.data
    if (!(a > 0 && a * d > b * b)) throw Error('Parallel paths require a positive definite metric.')
    const g = m.connection.data
    return { A: [0, 1, 4, 5].map((k) => -u * g[k] - v * g[k + 2]), metric: m.g.data }
  }
  let start = sample(0, 0),
    P = identity.slice(),
    drift = 0
  const base = start.metric,
    h = 1 / steps,
    path = [P]
  for (let j = 0; j < segments; j++) {
    if (j) start = sample(j, 0)
    for (let i = 0; i < steps; i++) {
      const mid = sample(j, (i + 0.5) * h),
        end = sample(j, (i + 1) * h)
      const shift = (d: number[], f: number) => P.map((x, k) => x + h * f * d[k])
      const a = product2(start.A, P),
        b = product2(mid.A, shift(a, 0.5)),
        c = product2(mid.A, shift(b, 0.5)),
        d = product2(end.A, shift(c, 1))
      P = shift(
        a.map((x, k) => x + 2 * b[k] + 2 * c[k] + d[k]),
        1 / 6,
      )
      const gram = product2([P[0], P[2], P[1], P[3]], product2(end.metric, P))
      drift = Math.max(
        drift,
        ...gram.map(
          (x, k) =>
            Math.abs(x - base[k]) /
            Math.sqrt(base[k === 0 || k === 1 ? 0 : 3]) /
            Math.sqrt(base[k % 2 === 0 ? 0 : 3]),
        ),
      )
      if (!Number.isFinite(drift) || drift > 1e-3)
        throw Error('Excessive metric drift. Refine the path or shorten the interval.')
      path.push(P)
      start = end
    }
  }
  return { base, path, drift, transport: map(field, P) }
}
// Identify the endpoint by (u,v) ↦ (u−period, sign·v).
// Compare metric values and their first two derivatives at the seam.
export function loopTransport(
  field: MetricField,
  period: number,
  sign: number,
  steps: number,
  laps = 1,
) {
  const { frame, formulas, point } = field
  if (
    !(period > 0) ||
    !Number.isFinite(period) ||
    frame.coordinates.length !== 2 ||
    ![-1, 1].includes(sign) ||
    !Number.isInteger(laps) ||
    laps < 1 ||
    laps > 32 ||
    (sign === -1 && point[1] !== 0)
  )
    throw Error('Use a positive period, sign ±1, 1–32 whole laps and v=0 for a reflected seam.')
  const parity = [1, sign]
  formulas.forEach((formula, k) => {
    const a = jet(formula, frame.coordinates, point),
      b = jet(formula, frame.coordinates, [point[0] + period, point[1]])
    const factor = parity[Math.floor(k / 2)] * parity[k % 2]
    const check = (x: number, y: number, p: number) => {
      if (Math.abs(x - factor * p * y) > 1e-8 * Math.max(1, Math.abs(x), Math.abs(y)))
        throw Error('Metric or its derivatives do not match across the seam.')
    }
    check(a.v, b.v, 1)
    a.d.forEach((x, i) => check(x, b.d[i], parity[i]))
    a.h.forEach((x, i) => check(x, b.h[i], parity[Math.floor(i / 2)] * parity[i % 2]))
  })
  const result = parallelPath(field, period, steps)
  const once = product2([1, 0, 0, sign], result.transport.data)
  let H = identity.slice()
  for (let i = 0; i < laps; i++) H = product2(once, H)
  return { ...result, once, holonomy: map(field, H) }
}
