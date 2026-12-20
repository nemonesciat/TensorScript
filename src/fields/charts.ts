import { jet } from './jets.ts'
import { tensor, type Frame, type Tensor, sameFrame, inverseMatrix } from './slots.ts'
import { manifold, type MetricField } from './manifold.ts'

// y(x) evaluated in the source chart. A chart change needs a local inverse.
export function transition(source: MetricField, target: Frame, expressions: string[]) {
  const { coordinates } = source.frame
  const n = coordinates.length
  if (n !== target.coordinates.length || expressions.length !== n)
    throw Error('Chart transitions require equal dimensions.')
  const vars = expressions.map((f) => jet(f, coordinates, source.point))
  const jacobian = tensor(
    [
      { frame: target, dual: false },
      { frame: source.frame, dual: true },
    ],
    vars.flatMap((v) => v.d),
  )
  let inverse: number[]
  try {
    inverse = inverseMatrix(jacobian.data, n)
  } catch {
    throw Error('Singular chart Jacobian. Choose a regular point on the overlap.')
  }
  return { jacobian, inverse, point: vars.map((v) => v.v), hessian: vars.flatMap((v) => v.h) }
}

export function pullback(target: MetricField, chart: ReturnType<typeof transition>) {
  const { jacobian, point, inverse, hessian } = chart
  const [to, from] = jacobian.slots
  if (!sameFrame(to.frame, target.frame)) throw Error('Expected a metric in the target chart.')
  const { g, connection, curvature } = manifold(target.frame, target.formulas, point)
  const n = point.length,
    J = jacobian.data
  const axes = point.map((_, i) => i)
  const sum = (f: (a: number) => number) => axes.reduce((x, i) => x + f(i), 0)
  const metric = tensor(
    [from, from],
    axes.flatMap((i) =>
      axes.map((j) => sum((a) => sum((b) => J[a * n + i] * g.data[a * n + b] * J[b * n + j]))),
    ),
  )
  const gamma = axes.flatMap((k) =>
    axes.flatMap((i) =>
      axes.map((j) =>
        sum(
          (a) =>
            inverse[k * n + a] *
            (hessian[(a * n + i) * n + j] +
              sum((b) =>
                sum((c) => connection.data[(a * n + b) * n + c] * J[b * n + i] * J[c * n + j]),
              )),
        ),
      ),
    ),
  )
  const R = curvature().R
  let data = R.data
  for (let slot = 0; slot < 4; slot++) {
    const step = n ** (3 - slot)
    data = data.map((_, k) => {
      const i = Math.floor(k / step) % n
      return sum((a) => data[k + (a - i) * step] * (slot === 0 ? inverse[i * n + a] : J[a * n + i]))
    })
  }
  return { metric, gamma, riemann: tensor([{ ...from, dual: false }, from, from, from], data) }
}

// Change every slot of a tensor at one point. Columns of J are the images
// of source basis vectors in target coordinates. Lower slots use J^{-T}.
export function reframe(value: Tensor, map: Tensor, reverse = false) {
  const [out, input] = map.slots
  if (
    map.slots.length !== 2 ||
    out.dual ||
    !input.dual ||
    map.unit !== '1' ||
    out.frame.coordinates.length !== input.frame.coordinates.length
  )
    throw Error('Use a dimensionless square map with target and source-dual slots.')
  const from = reverse ? out.frame : input.frame,
    to = reverse ? input.frame : out.frame
  if (!value.slots.length || value.slots.some((slot) => !sameFrame(slot.frame, from)))
    throw Error('All tensor slots must belong to ' + from.name + '.')
  const n = from.coordinates.length,
    inv = inverseMatrix(map.data, n)
  const push = reverse ? inv : map.data,
    back = reverse ? map.data : inv
  let data = value.data
  for (const [slot, { dual }] of value.slots.entries()) {
    const stride = n ** (value.slots.length - slot - 1)
    data = data.map((_, k) => {
      const i = Math.floor(k / stride) % n
      let sum = 0
      for (let j = 0; j < n; j++)
        sum += data[k + (j - i) * stride] * (dual ? back[j * n + i] : push[i * n + j])
      return sum
    })
  }
  return tensor(
    value.slots.map(({ dual }) => ({ frame: to, dual })),
    data,
    value.unit,
  )
}
export function pairing(a: Tensor, v: Tensor) {
  if (
    a.slots.length !== 1 ||
    v.slots.length !== 1 ||
    !a.slots[0].dual ||
    v.slots[0].dual ||
    !sameFrame(a.slots[0].frame, v.slots[0].frame) ||
    a.unit !== '1' ||
    v.unit !== '1'
  )
    throw Error('Use a dimensionless covector and vector in the same frame.')
  return tensor([], [a.data.reduce((sum, x, i) => sum + x * v.data[i], 0)])
}
