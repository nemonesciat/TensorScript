// Second-order jets (value, x, y, xx, xy, yy) for the interactive preview.
// The independent geometry evaluator reads the exported metric expressions.
type D = [number, number, number, number, number, number]
const zero = (v = 0): D => [v, 0, 0, 0, 0, 0]
function plus(a: D, b: D, k = 1): D {
  return [
    a[0] + k * b[0],
    a[1] + k * b[1],
    a[2] + k * b[2],
    a[3] + k * b[3],
    a[4] + k * b[4],
    a[5] + k * b[5],
  ]
}
function mul(a: D, b: D): D {
  const [v, x, y, xx, xy, yy] = a,
    [w, s, t, ss, st, tt] = b
  return [
    v * w,
    x * w + v * s,
    y * w + v * t,
    xx * w + 2 * x * s + v * ss,
    xy * w + x * t + y * s + v * st,
    yy * w + 2 * y * t + v * tt,
  ]
}
function chain([, x, y, xx, xy, yy]: D, v: number, d: number, h: number): D {
  return [v, d * x, d * y, d * xx + h * x * x, d * xy + h * x * y, d * yy + h * y * y]
}
export type Term = { x: number; y: number; height: number; q: number; a: number; b: number }
export function directional(terms: Term[], x: number, y: number) {
  let p = zero(),
    a = zero(),
    b = zero()
  for (const t of terms) {
    const u = x - t.x,
      v = y - t.y,
      d = -2 * t.q,
      r = d * u,
      s = d * v,
      g = Math.exp(-t.q * (u * u + v * v))
    const f: D = [g, r * g, s * g, (d + r * r) * g, r * s * g, (d + s * s) * g]
    p = plus(p, f, t.height)
    a = plus(a, f, t.a)
    b = plus(b, f, t.b)
  }
  // Cayley parametrization. Each pin contributes a vector of length ≤ 0.25.
  const one = zero(1),
    den = plus(plus(one, mul(a, a), -1), mul(b, b), -1)
  const inv = 1 / den[0],
    e = Math.exp(2 * p[0])
  const conformal = chain(p, e, 2 * e, 4 * e),
    factor = mul(conformal, chain(den, inv, -inv * inv, 2 * inv ** 3))
  const E = plus(plus(zero(), mul(factor, plus(one, a)), 2), conformal, -1)
  const F = plus(zero(), mul(factor, b), 2)
  const G = plus(plus(zero(), mul(factor, plus(one, a, -1)), 2), conformal, -1)
  const det = e * e
  // First-kind Christoffel pairs for xx, xy, yy and their raised forms.
  const raise = (u: number, v: number) => [(G[0] * u - F[0] * v) / det, (E[0] * v - F[0] * u) / det]
  const xx = raise(E[1] / 2, F[1] - E[2] / 2),
    xy = raise(E[2] / 2, G[1] / 2),
    yy = raise(F[2] - G[1] / 2, G[2] / 2)
  const curvature =
    (F[4] -
      (E[5] + G[3]) / 2 +
      (E[2] * xy[0] + G[1] * xy[1]) / 2 -
      (E[1] * yy[0]) / 2 -
      (F[1] - E[2] / 2) * yy[1]) /
    det
  return { phi: p[0], dx: p[1], dy: p[2], curvature, E: E[0], F: F[0], G: G[0], xx, xy, yy }
}

export function coefficients(terms: Term[]) {
  const sum = (key: 'height' | 'a' | 'b') =>
    '(' +
    (terms
      .filter((t) => t[key] !== 0)
      .map((t) => t[key] + '*exp(-((x-(' + t.x + '))^2+(y-(' + t.y + '))^2)*' + t.q + ')')
      .join('+') || '0') +
    ')'
  const p = sum('height'),
    a = sum('a'),
    b = sum('b')
  const e = 'exp(2*' + p + ')'
  if (terms.every((t) => !t.a && !t.b)) return [terms.length ? e : '1', '0', terms.length ? e : '1']
  const d = '(1-' + a + '^2-' + b + '^2)'
  return [
    e + '*(2*(1+' + a + ')/' + d + '-1)',
    e + '*2*' + b + '/' + d,
    e + '*(2*(1-' + a + ')/' + d + '-1)',
  ]
}
