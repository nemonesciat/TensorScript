import { manifold, geodesic, type MetricField } from './manifold.ts'
type Matrix = number[][]
const axes = [0, 1, 2, 3]
const identity = () => [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
]
const map = (a: Matrix, f: (x: number, i: number, j: number) => number) =>
  a.map((r, i) => r.map((x, j) => f(x, i, j)))
const add = (a: Matrix, b: Matrix, k: number) => map(a, (x, i, j) => x + k * b[i][j])
const acceleration = (t: Matrix, j: Matrix) =>
  map(t, (_, a, b) => -t[a].reduce((s, x, k) => s + x * j[k][b], 0))

// Classical RK4 for (J,J') using actual midpoint curvature samples.
function advance([j, v]: Matrix[], a: Matrix, m: Matrix, b: Matrix, h: number) {
  const k1 = acceleration(a, j),
    v2 = add(v, k1, h / 2)
  const k2 = acceleration(m, add(j, v, h / 2)),
    v3 = add(v, k2, h / 2)
  const k3 = acceleration(m, add(j, v2, h / 2)),
    v4 = add(v, k3, h)
  const k4 = acceleration(b, add(j, v3, h))
  const update = (x: Matrix, p: Matrix, q: Matrix, r: Matrix, s: Matrix) =>
    map(x, (y, i, l) => y + (h * (p[i][l] + 2 * q[i][l] + 2 * r[i][l] + s[i][l])) / 6)
  return [update(j, v, v2, v3, v4), update(v, k1, k2, k3, k4)]
}

function inner(g: number[], v: number[], w: number[]) {
  return g.reduce((s, x, k) => s + x * v[Math.floor(k / 4)] * w[k % 4], 0)
}

// Orthogonalize coordinate directions in the observer's rest space.
function screen(g: number[], u: number[]) {
  const basis: Matrix = []
  const norm = inner(g, u, u)
  if (!(norm < -1e-10)) throw Error('Use a timelike velocity with g(v,v) < 0.')
  for (const i of axes) {
    const e = axes.map((k) => Number(k === i))
    let v = e.map((x, k) => x - (u[k] * inner(g, e, u)) / norm)
    for (const w of basis) {
      const a = inner(g, v, w)
      v = v.map((x, k) => x - a * w[k])
    }
    const n = inner(g, v, v)
    if (n > 1e-10) basis.push(v.map((x) => x / Math.sqrt(n)))
  }
  if (basis.length !== 3)
    throw Error('Choose a regular Lorentzian metric with three spatial directions.')
  return basis
}

// Same affine parameter as geodesic(). The layer order is full, Weyl, Ricci.
export function tidalHistory(field: MetricField, velocity: number[], duration: number, steps = 96) {
  const { frame, formulas, point } = field
  if (
    point.length !== 4 ||
    velocity.length !== 4 ||
    !Number.isInteger(steps) ||
    steps < 1 ||
    steps > 256 ||
    !Number.isFinite(duration) ||
    duration <= 0
  )
    throw Error('Use four coordinates, a positive interval and 1–256 steps.')
  const initial = manifold(frame, formulas, point).g.data
  const clock = Math.sqrt(-inner(initial, velocity, velocity))
  const paths = screen(initial, velocity).map((w) =>
    geodesic(field, velocity, w, duration, 2 * steps),
  )
  function sample(k: number) {
    const { point: x, velocity: u, s } = paths[0][k]
    const basis = paths.map((path) => path[k].vector)
    const { g, curvature } = manifold(frame, formulas, x)
    const drift = Math.max(
      Math.abs(inner(g.data, u, u) / (clock * clock) + 1),
      ...basis.flatMap((v, i) => [
        Math.abs(inner(g.data, v, u) / clock),
        ...basis.map((w, j) => Math.abs(inner(g.data, v, w) - Number(i === j))),
      ]),
    )
    if (!Number.isFinite(drift) || drift > 1e-4)
      throw Error('Frame drift exceeds tolerance. Shorten the path or refine the step size.')
    const { R, Ric, weyl: decompose } = curvature()
    const W = decompose().data
    // R has an upper first index. Weyl already has all four indices down.
    function tide(data: number[], raise: boolean) {
      return basis.map((v) => {
        const left = raise
          ? axes.map((i) => axes.reduce((s, j) => s + g.data[i * 4 + j] * v[j], 0))
          : v
        return basis.map((w) => {
          let y = 0
          for (const a of axes)
            for (const b of axes)
              for (const c of axes)
                for (const d of axes)
                  y += data[((a * 4 + b) * 4 + c) * 4 + d] * left[a] * u[b] * w[c] * u[d]
          return y
        })
      })
    }
    const full = tide(R.data, true),
      weyl = tide(W, false)
    return {
      s,
      properTime: s * clock,
      point: x,
      velocity: u,
      basis,
      drift,
      ricciVV: inner(Ric.data, u, u),
      tides: [full, weyl, add(full, weyl, -1)],
    }
  }
  let state = axes.slice(0, 3).map(() => [identity(), map(identity(), () => 0)])
  let current = sample(0)
  const snapshot = () => ({ ...current, maps: state.map(([j]) => j) })
  const frames = [snapshot()]
  for (let i = 0; i < steps; i++) {
    const mid = sample(2 * i + 1),
      next = sample(2 * i + 2)
    state = state.map((v, l) =>
      advance(v, current.tides[l], mid.tides[l], next.tides[l], duration / steps),
    )
    if (!state.flat(3).every(Number.isFinite))
      throw Error('Separation diverged. Shorten the interval.')
    current = next
    frames.push(snapshot())
  }
  return frames
}

// A frozen, symmetric Jacobi operator in a Euclidean three-frame.
export function frozenCloud(ric: number[], direction: number[], duration: number) {
  const norm = Math.hypot(...direction)
  if (
    ric.length !== 9 ||
    direction.length !== 3 ||
    !Number.isFinite(norm) ||
    norm < 1e-10 ||
    !ric.every(Number.isFinite) ||
    !Number.isFinite(duration) ||
    duration < 0 ||
    duration > 1
  )
    throw Error('Use a finite 3×3 Ricci map, nonzero direction and duration from 0 to 1.')
  const u = direction.map((x) => x / norm)
  const P = map(identity(), (x, i, j) => x - u[i] * u[j])
  const R = P.map((_, i) => ric.slice(i * 3, i * 3 + 3))
  const inner = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0)
  const mul = (v: number[]) => R.map((row) => inner(row, v))
  const shift = inner(mul(u), u) - (ric[0] + ric[4] + ric[8]) / 2
  // In dimension three, T = P Ric P + (Ric(u,u) − S/2) P.
  const T = map(P, (x, i, j) => {
    if (Math.abs(R[i][j] - R[j][i]) > 1e-10)
      throw Error('Cloud input must be symmetric in an orthonormal frame.')
    return inner(P[i], mul(P[j])) + shift * x
  })
  const stiffness =
    duration * Math.sqrt(Math.max(...T.map((row) => row.reduce((a, x) => a + Math.abs(x), 0))))
  if (!Number.isFinite(stiffness) || stiffness > 16)
    throw Error('Shorten the cloud duration for this curvature.')
  const steps = Math.max(1, Math.ceil(24 * stiffness))
  let state = [identity(), map(identity(), () => 0)]
  for (let i = 0; i < steps; i++) state = advance(state, T, T, T, duration / steps)
  return state[0].flat()
}
