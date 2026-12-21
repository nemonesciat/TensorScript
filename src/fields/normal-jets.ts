import { series, compileComponent } from './taylor.ts'
import type { MetricField } from './manifold.ts'

// A sixth-order metric jet gives K through degree four. No evaluations
// away from the center enter the prediction.
export function normalJets(field: MetricField) {
  const R = series(6, [0, 1]),
    { add, mul, constant } = R
  const g = field.formulas.map((s) => compileComponent(s, field.frame.coordinates)(field.point, R))
  function partial(a: number[], axis: number) {
    const b = constant(0)
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 6 - i; j++)
        b[7 * i + j] = axis ? (j + 1) * a[7 * i + j + 1] : (i + 1) * a[7 * i + j + 7]
    return b
  }
  const inv = R.power(add(mul(g[0], g[3]), mul(g[1], g[1]), -1), -1)
  const inverse = [g[3], g[1].map((x) => -x), g[1].map((x) => -x), g[0]].map((x) => mul(x, inv))
  const dg = (i: number, j: number, k: number) => partial(g[2 * i + j], k)
  const gamma = Array.from({ length: 8 }, (_, index) => {
    const i = index >> 2,
      j = (index >> 1) & 1,
      k = index & 1
    let sum = constant(0)
    for (let l = 0; l < 2; l++) {
      const first = add(add(dg(l, j, k), dg(l, k, j)), dg(j, k, l), -1)
      sum = add(sum, mul(inverse[2 * i + l], first), 0.5)
    }
    return sum
  })
  // R_1212 from second derivatives and the two Christoffel products.
  let lower = add(
    partial(dg(0, 1, 0), 1),
    add(partial(dg(0, 0, 1), 1), partial(dg(1, 1, 0), 0)),
    -0.5,
  )
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++) {
      const term = add(
        mul(gamma[4 * i + 1], gamma[4 * j + 1]),
        mul(gamma[4 * i], gamma[4 * j + 3]),
        -1,
      )
      lower = add(lower, mul(g[2 * i + j], term))
    }
  const K = mul(inv, lower)
  if (!K.every(Number.isFinite)) throw Error('Metric jet overflow.')
  // Substitute a unit geodesic x(r) into the center series, solving the
  // geodesic equation coefficient by coefficient through order four.
  return (velocity: number[]) => {
    const x = velocity.map((v) => {
      const a = constant(0)
      a[7] = v
      return a
    })
    function substitute(f: number[], degree: number) {
      const powers = x.map((a) => {
        const p = [constant(1)]
        for (let i = 1; i <= degree; i++) p.push(mul(a, p[i - 1]))
        return p
      })
      let sum = constant(0)
      for (let i = 0; i <= degree; i++)
        for (let j = 0; j <= degree - i; j++)
          if (f[7 * i + j]) sum = add(sum, mul(powers[0][i], powers[1][j]), f[7 * i + j])
      return sum
    }
    for (let n = 2; n <= 4; n++) {
      const v = x.map((a) => partial(a, 0))
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 2; j++)
          for (let k = 0; k < 2; k++) {
            const term = mul(substitute(gamma[4 * i + 2 * j + k], n - 2), mul(v[j], v[k]))
            x[i][7 * n] -= term[7 * (n - 2)] / (n * (n - 1))
          }
    }
    const k = substitute(K, 4)
    return Array.from({ length: 5 }, (_, i) => k[7 * i])
  }
}

// J'' + K(r)J = 0, J(0)=0, J'(0)=1. Coefficients include factorials.
export function jacobiSeries(curvature: number[]) {
  const j = [0, 1, 0]
  for (let n = 1; n <= 5; n++) {
    let s = 0
    for (let i = 0; i < n; i++) s += curvature[i] * j[n - i]
    j.push(-s / ((n + 1) * (n + 2)))
  }
  if (!j.every(Number.isFinite)) throw Error('Non-finite Jacobi jet.')
  return j
}
