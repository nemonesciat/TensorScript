import { directional, coefficients } from './direction.ts'
/** Gaussian log area and directional distortion on a Riemannian plane, with two flat spectator axes. */
export type Pin = {
  x: number
  y: number
  height: number
  width: number
  stretch?: number
  angle?: number
}
export const travel = 6.4
export const launchX = -3.2

export function relief(pins: Pin[]) {
  if (
    pins.length > 3 ||
    pins.some(
      ({ x, y, height, width, stretch = 0, angle = 0 }) =>
        Math.abs(stretch) > 0.25 ||
        Math.abs(angle) > 180 ||
        ![stretch, angle, x, y, height, width].every(Number.isFinite) ||
        Math.abs(x) > 4 ||
        Math.abs(y) > 3 ||
        Math.abs(height) > 0.4 ||
        width < 0.55 ||
        width > 1.6,
    )
  )
    throw Error(
      'Use up to three pins in the chart with |height| ≤ 0.4, width 0.55–1.6, |stretch| ≤ 0.25 and |angle| ≤ 180°.',
    )
  const terms = pins.map(({ x, y, height, width, stretch = 0, angle = 0 }) => ({
    x,
    y,
    height,
    q: 1 / (width * width),
    a: stretch * Math.cos((angle * Math.PI) / 90),
    b: stretch * Math.sin((angle * Math.PI) / 90),
  }))
  const sample = (x: number, y: number) => directional(terms, x, y)
  function rhs([x, y, u, v, j, w]: number[]) {
    const { xx, xy, yy, curvature } = sample(x, y)
    const acc = (i: number) => -xx[i] * u * u - 2 * xy[i] * u * v - yy[i] * v * v
    return [u, v, acc(0), acc(1), w, -curvature * j]
  }
  function ray(y: number, steps = 192) {
    if (
      !Number.isInteger(steps) ||
      steps < 1 ||
      steps > 2048 ||
      !Number.isFinite(y) ||
      Math.abs(y) > 3
    )
      throw Error('Invalid launch or step count.')
    const h = travel / steps
    let state = [launchX, y, 1 / Math.sqrt(sample(launchX, y).E), 0, 1, 0]
    const shift = (k: number[], dt: number) => state.map((x, i) => x + dt * k[i])
    const result = []
    for (let i = 0; i <= steps; i++) {
      const [x, y, u, v, j, slope] = state,
        angle = Math.atan2(v, u)
      result.push({ s: i * h, x, y, angle, j, slope, ...sample(x, y) })
      if (i === steps) break
      const a = rhs(state),
        b = rhs(shift(a, h / 2)),
        c = rhs(shift(b, h / 2)),
        d = rhs(shift(c, h))
      state = state.map((x, k) => x + (h * (a[k] + 2 * b[k] + 2 * c[k] + d[k])) / 6)
    }
    return result
  }
  const [E, F, G] = coefficients(terms)
  const velocity = [1 / Math.sqrt(sample(launchX, 0).E), 0, 0, Math.SQRT2]
  const source = [
    '# Metric sculptor. Central geodesic, initially stationary separations.',
    '# Velocity ' + velocity.join(',') + '   Interval ' + travel,
    'frame Relief(x,y,z,t) +',
    'g = metric(Relief; ' +
      launchX +
      ',0,0,0; ' +
      [E, F, 0, 0, F, G, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1].join(',') +
      ')',
    'Gamma = connection(g)',
    'R = riemann(Gamma)',
    'Ric = contract(R,1,3)',
    'mixed = raise(Ric,g,1)',
    'S = contract(mixed,1,2)',
    'W = weyl(R)',
  ].join('\n')
  return { sample, ray, velocity, source }
}
