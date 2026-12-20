/** Gaussian log length scales on an exact conformal plane, with two flat spectator axes. */
export type Pin = { x: number; y: number; height: number; width: number }
export const travel = 6.4
export const launchX = -3.2

export function relief(pins: Pin[]) {
  if (
    pins.length > 3 ||
    pins.some(
      ({ x, y, height, width }) =>
        ![x, y, height, width].every(Number.isFinite) ||
        Math.abs(x) > 4 ||
        Math.abs(y) > 3 ||
        Math.abs(height) > 0.4 ||
        width < 0.55 ||
        width > 1.6,
    )
  )
    throw Error('Use up to three pins in the chart with |height| ≤ 0.4 and width 0.55–1.6.')
  const terms = pins.map(({ x, y, height, width }) => ({ x, y, height, q: 1 / (width * width) }))
  function sample(x: number, y: number) {
    let phi = 0,
      dx = 0,
      dy = 0,
      lap = 0
    for (const p of terms) {
      const a = x - p.x,
        b = y - p.y,
        r = (a * a + b * b) * p.q,
        h = p.height * Math.exp(-r)
      phi += h
      dx -= 2 * p.q * a * h
      dy -= 2 * p.q * b * h
      lap += 4 * p.q * (r - 1) * h
    }
    return { phi, dx, dy, curvature: -Math.exp(-2 * phi) * lap }
  }
  // Unit spatial speed. The moving normal and z are parallel along the ray.
  // In the boosted tangent, normal, z basis the tidal matrix is diag(0,K,0).
  function rhs([x, y, angle, j, v]: number[]) {
    const { phi, dx, dy, curvature } = sample(x, y),
      speed = Math.exp(-phi)
    const a = speed * Math.cos(angle),
      b = speed * Math.sin(angle)
    return [a, b, a * dy - b * dx, v, -curvature * j]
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
    let state = [launchX, y, 0, 1, 0]
    const shift = (k: number[], dt: number) => state.map((x, i) => x + dt * k[i])
    const result = []
    for (let i = 0; i <= steps; i++) {
      const [x, y, angle, j, slope] = state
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
  const sum = terms
    .map((p) => p.height + '*exp(-((x-(' + p.x + '))^2+(y-(' + p.y + '))^2)*' + p.q + ')')
    .join('+')
  const g = sum ? 'exp(2*(' + sum + '))' : '1'
  const velocity = [Math.exp(-sample(launchX, 0).phi), 0, 0, Math.SQRT2]
  const source = [
    '# Metric sculptor. Central geodesic, initially stationary separations.',
    '# Velocity ' + velocity.join(',') + '   Interval ' + travel,
    'frame Relief(x,y,z,t) +',
    'g = metric(Relief; ' +
      launchX +
      ',0,0,0; ' +
      [g, 0, 0, 0, 0, g, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1].join(',') +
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
