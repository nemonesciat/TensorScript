import { type Tensor, slotName, tensor } from './slots.ts'
import { matches } from '../core.ts'

export type ViewShape = {
  kind: 'scalar' | 'vector' | 'covector' | 'map' | 'tensor' | 'array'
  axes: { label: string; size: number }[]
  frame: 'euclidean3' | 'components'
  unit: string
}
// A dimension alone never establishes an orthonormal frame or a map.
export function viewPlan(shape: ViewShape, count: number) {
  const { kind, axes, frame, unit } = shape
  if (
    !['scalar', 'vector', 'covector', 'map', 'tensor', 'array'].includes(kind) ||
    !['euclidean3', 'components'].includes(frame) ||
    !unit ||
    axes.length > 8 ||
    axes.some((a) => !a.label || !Number.isSafeInteger(a.size) || a.size < 1)
  )
    throw Error('Invalid editor type or axes.')
  const sizes = axes.map((a) => a.size)
  const total = sizes.reduce((a, b) => a * b, 1)
  if (total !== count || total > 16384)
    throw Error('Component count disagrees with the declared shape or exceeds 16384.')
  const rank =
    kind === 'scalar' ? 0 : kind === 'vector' || kind === 'covector' ? 1 : kind === 'map' ? 2 : null
  if (rank !== null && axes.length !== rank) throw Error('Wrong number of axes for ' + kind)
  const geometry =
    kind !== 'map' && kind !== 'vector'
      ? kind === 'covector'
        ? 'Raise the covector with a metric to draw a vector.'
        : 'Choose a vector or linear map. A component slice alone has no geometric action.'
      : frame !== 'euclidean3' || sizes.some((n) => n !== 3)
        ? 'Supply an orthonormal 3D frame or explicitly project into one.'
        : null
  return {
    format: 'tensorscript/views/1',
    shape,
    count,
    geometry,
    leading: axes.slice(0, -2),
    rows: sizes.at(-2) ?? 1,
    columns: sizes.at(-1) ?? 1,
  }
}
export function tensorViews(t: Tensor) {
  const { slots, data, unit } = tensor(t.slots, t.data, t.unit)
  const kind = !slots.length
    ? 'scalar'
    : slots.length === 1
      ? slots[0].dual
        ? 'covector'
        : 'vector'
      : slots.length === 2 && !slots[0].dual && slots[1].dual
        ? 'map'
        : 'tensor'
  return {
    ...viewPlan(
      {
        kind,
        unit,
        frame: 'components',
        axes: slots.map((s) => ({ label: slotName(s), size: s.frame.coordinates.length })),
      },
      data.length,
    ),
    slots,
  }
}
export function readTensorViews(t: Tensor, raw: unknown) {
  const fresh = tensorViews(t)
  if (!matches(fresh, raw)) throw Error('View metadata disagrees with tensor.')
  return fresh
}
// One-based leading indices, with provenance for each displayed row-major cell.
export function componentPlane(shape: ViewShape, data: number[], prefix: number[]) {
  const p = viewPlan(shape, data.length)
  if (
    prefix.length !== p.leading.length ||
    prefix.some((v, i) => !Number.isInteger(v) || v < 1 || v > p.leading[i].size)
  )
    throw Error('Select one valid index for each leading axis.')
  const start = prefix.reduce((v, x, i) => v * shape.axes[i].size + x - 1, 0) * p.rows * p.columns
  return {
    start,
    rows: p.rows,
    columns: p.columns,
    values: data.slice(start, start + p.rows * p.columns),
    prefix: [...prefix],
  }
}
