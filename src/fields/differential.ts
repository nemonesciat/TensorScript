import { jet, type Jet } from './jets.ts'
import { type Tensor, tensor, changeIndex, contract } from './slots.ts'
import type { MetricField } from './manifold.ts'

// Γ is ordered upper, lower, lower. Use the same contraction in the chart renderer.
export function scalarDerivatives(f: Jet, inverse: number[], gamma: number[]) {
  const n = f.d.length
  const grad = f.d.map((_, i) => f.d.reduce((s, d, j) => s + inverse[i * n + j] * d, 0))
  const hessian = f.h.map((v, k) => f.d.reduce((s, d, i) => s - d * gamma[i * n * n + k], v))
  const laplacian = hessian.reduce((s, v, i) => s + inverse[i] * v, 0)
  return { grad, hessian, laplacian }
}

type Model = { g: Tensor; inverse: Tensor; connection: Tensor }
export function fieldSample(field: MetricField, m: Model, formulas: string[], scalar: boolean) {
  const { frame, point } = field,
    n = frame.coordinates.length
  if (formulas.length !== (scalar ? 1 : n)) throw Error('Supply one formula per field component.')
  const values = formulas.map((s) => jet(s, frame.coordinates, point))
  const up = { frame, dual: false },
    lo = { frame, dual: true }
  const gamma = m.connection.data
  if (scalar) {
    const f = values[0],
      { grad, hessian, laplacian } = scalarDerivatives(f, m.inverse.data, gamma)
    const H = tensor([lo, lo], hessian)
    return {
      value: tensor([], [f.v]),
      d: tensor([lo], f.d),
      grad: tensor([up], grad),
      hessian: H,
      laplaceBeltrami: tensor([], [laplacian]),
      derivative: changeIndex(H, m.g, 1, true),
    }
  }
  // (∇X)^i_j = ∂_j X^i + Γ^i_jk X^k
  const derivative = tensor(
    [up, lo],
    values.flatMap((v, i) =>
      v.d.map((d, j) => values.reduce((s, x, k) => s + gamma[(i * n + j) * n + k] * x.v, d)),
    ),
  )
  return {
    value: tensor(
      [up],
      values.map((x) => x.v),
    ),
    derivative,
  }
}
export function divergence(derivative: Tensor) {
  return contract(derivative, 1, 2)
}
