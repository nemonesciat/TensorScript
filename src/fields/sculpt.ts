import { square } from './square.ts'
import type { Jet } from './jets.ts'

// Bernstein degree four times (1-x²)^3. Differentiate the two powers
// directly so the first three derivatives are stable even at the rim.
export function basis(x: number) {
  const l = 1 + x,
    r = 1 - x
  return [1, 4, 6, 4, 1].map((w, i) => {
    const a = i + 3,
      b = 7 - i
    const p = (j: number, k: number) => (w / 16) * l ** (a - j) * r ** (b - k)
    return [
      p(0, 0),
      a * p(1, 0) - b * p(0, 1),
      a * (a - 1) * p(2, 0) - 2 * a * b * p(1, 1) + b * (b - 1) * p(0, 2),
      a * (a - 1) * (a - 2) * p(3, 0) -
        3 * a * (a - 1) * b * p(2, 1) +
        3 * a * b * (b - 1) * p(1, 2) -
        b * (b - 1) * (b - 2) * p(0, 3),
    ]
  })
}
export function validateShape(h: number[]) {
  if (!Array.isArray(h) || h.length !== 25 || h.some((v) => !Number.isFinite(v) || Math.abs(v) > 3))
    throw Error('Use 25 sculpt coefficients in [−3,3], u varying fastest.')
}
export function surfaceSample(h: number[], point: number[]) {
  square(point)
  validateShape(h)
  return evaluateShape(h, basis(point[0]), basis(point[1]))
}
export function evaluateShape(h: number[], u: number[][], v: number[][]) {
  function d(i: number, j: number) {
    let sum = 0
    for (let y = 0; y < 5; y++) {
      let row = 0
      for (let x = 0; x < 5; x++) row += h[5 * y + x] * u[x][i]
      sum += row * v[y][j]
    }
    return sum
  }
  const z = d(0, 0),
    p = d(1, 0),
    q = d(0, 1),
    a = d(2, 0),
    b = d(1, 1),
    c = d(0, 2)
  const E = 1 + p * p,
    F = p * q,
    G = 1 + q * q,
    D = 1 + p * p + q * q,
    w = Math.sqrt(D)
  const H = (G * a - 2 * F * b + E * c) / (2 * w * D),
    K = (a * c - b * b) / (D * D),
    r = Math.sqrt(Math.max(0, H * H - K))
  return {
    z,
    p,
    q,
    a,
    b,
    c,
    E,
    F,
    G,
    w,
    H,
    K,
    high: H + r,
    low: H - r,
    third: () => [d(3, 0), d(2, 1), d(1, 2), d(0, 3)],
  }
}
export function graphJets(heights: number[], point: number[]): Jet[] {
  const s = surfaceSample(heights, point)
  const { p, q, a, b, c } = s,
    [A, B, C, D] = s.third()
  const slope = [p, q],
    second = [
      [a, b],
      [b, c],
    ],
    third = [
      [A, B, B, C],
      [B, C, C, D],
    ]
  function component(i: number, j: number) {
    const x = slope[i],
      y = slope[j]
    return {
      v: Number(i === j) + x * y,
      d: second[i].map((t, k) => t * y + x * second[j][k]),
      h: third[i].map(
        (t, k) =>
          t * y +
          x * third[j][k] +
          second[i][k >> 1] * second[j][k % 2] +
          second[i][k % 2] * second[j][k >> 1],
      ),
    }
  }
  const cross = component(0, 1)
  return [component(0, 0), cross, cross, component(1, 1)]
}
