import { type Tensor, type Frame, tensor, inverseMatrix } from './slots.ts'
import { type MetricField, modelAt } from './manifold.ts'
import { integratePath, product2 } from './holonomy.ts'
import { carry, sheetOperation } from './routed.ts'
import type { UV } from './paths.ts'

export type Site = { metric: string; point: UV }
export type Arrival = { from: string; angle: number; drift: number }
export type Located = Tensor & { site: Site; name: string }
function frameAt(site: Site): Frame {
  return {
    name: '@' + site.metric + '(' + site.point.join(',') + ')',
    coordinates: ['e1', 'e2', 'e3'],
    orientation: 1,
  }
}
function same(a: UV, b: UV) {
  return a[0] === b[0] && a[1] === b[1]
}
// The positive upper Cholesky factor sends coordinate components to a
// fixed orthonormal convention. The third direction is a flat product line.
function coframe([E, F, , G]: number[]) {
  const x = Math.sqrt(E),
    y = F / x,
    z = Math.sqrt(G - y * y)
  if (!(x > 0 && z > 0)) throw Error('Use a positive definite surface metric.')
  return [x, y, 0, z]
}
// Keep the same integration grid for a probe and for its downstream vertex.
function segment(field: MetricField, from: UV, to: UV, steps: number) {
  const run = integratePath(field, 1, steps, (_, t) => ({
    point: t === 1 ? to : from.map((x, i) => x + t * (to[i] - x)),
    velocity: to.map((x, i) => x - from[i]),
  }))
  const inverseStart = inverseMatrix(coframe(run.base), 2)
  function sample(index: number) {
    if (!Number.isInteger(index) || index < 0 || index > steps)
      throw Error('Choose a wire sample from 0 through steps.')
    const point: UV =
      index === steps
        ? to
        : [
            from[0] + (index / steps) * (to[0] - from[0]),
            from[1] + (index / steps) * (to[1] - from[1]),
          ]
    const end = coframe(modelAt(field, point).g.data)
    const matrix =
      index === 0 ? [1, 0, 0, 1] : product2(end, product2(run.path[index], inverseStart))
    return { point, matrix, drift: run.drift }
  }
  return sample
}
export function wireSeries(field: MetricField, source: Located, to: UV, steps: number) {
  if (
    to.length !== 2 ||
    !to.every(Number.isFinite) ||
    !Number.isInteger(steps) ||
    steps < 4 ||
    steps > 128
  )
    throw Error('Use two finite endpoint coordinates and 4–128 steps.')
  const sample = segment(field, source.site.point, to, steps)
  return (index: number) => {
    const { point, matrix, drift } = sample(index)
    const site = { metric: source.site.metric, point }
    return { site, value: carry(source, site, matrix), drift }
  }
}
export function wireTransport(field: MetricField, from: UV, to: UV, steps: number) {
  const {
    matrix: [a, b, c, d],
    drift,
  } = segment(field, from, to, steps)(steps)
  return { data: [a, b, 0, c, d, 0, 0, 0, 1], angle: Math.atan2(c, a), drift }
}
const signatures: Record<string, string> = {
  scalar: 's:s',
  vector: 'sss:v',
  covector: 'sss:w',
  matrix: 'sssssssss:m',
  stretch: 'sss:m',
  shear: 's:m',
  rotate: 's:m',
  compose: 'mm:m',
  apply: 'mv:v',
  plus: 'mm:m',
  minus: 'mm:m',
  outer: 'vw:m',
  pair: 'wv:s',
  pull: 'mw:w',
  add: 'vv:v',
  scale: 'sv:v',
  norm: 'v:s',
  trace: 'm:s',
  det: 'm:s',
  inverse: 'm:m',
  transpose: 'm:m',
  iterate: 'mss:m',
  slices: 'mmm:b',
  bind: 'bv:m',
  contract: 'bvv:v',
  asRow: 'v:w',
  asColumn: 'w:v',
  scalarPlus: 'ss:s',
  scalarMinus: 'ss:s',
  mul: 'ss:s',
}
const slots: Record<string, boolean[]> = {
  s: [],
  v: [false],
  w: [true],
  m: [false, true],
  b: [false, true, true],
}
function kind(t: Tensor) {
  return Object.keys(slots).find(
    (k) => slots[k].length === t.slots.length && slots[k].every((d, i) => d === t.slots[i].dual),
  )
}
const axes = [0, 1, 2]
const dot = (x: number[], y: number[]) => x.reduce((a, v, i) => a + v * y[i], 0)
const trans = (a: number[]) => axes.flatMap((i) => axes.map((j) => a[i + 3 * j]))
const mv = (a: number[], v: number[]) => axes.map((i) => dot(a.slice(3 * i, 3 * i + 3), v))
const product = (a: number[], b: number[]) =>
  trans(axes.flatMap((i) => mv(a, trans(b).slice(3 * i, 3 * i + 3))))
function compute(op: string, args: number[][]) {
  const [a, b, c] = args
  switch (op) {
    case 'pass':
    case 'asRow':
    case 'asColumn':
      return a.slice()
    case 'stretch':
      return [a[0], 0, 0, 0, b[0], 0, 0, 0, c[0]]
    case 'shear':
      return [1, a[0], 0, 0, 1, 0, 0, 0, 1]
    case 'rotate': {
      const x = Math.cos(a[0]),
        y = Math.sin(a[0])
      return [x, -y, 0, y, x, 0, 0, 0, 1]
    }
    case 'compose':
      return product(a, b)
    case 'apply':
      return mv(a, b)
    case 'plus':
    case 'add':
    case 'scalarPlus':
      return a.map((x, i) => x + b[i])
    case 'minus':
    case 'scalarMinus':
      return a.map((x, i) => x - b[i])
    case 'outer':
      return a.flatMap((x) => b.map((y) => x * y))
    case 'pull':
      return mv(trans(a), b)
    case 'pair':
      return [dot(a, b)]
    case 'scale':
    case 'mul':
      return b.map((x) => a[0] * x)
    case 'norm':
      return [Math.hypot(...a)]
    case 'trace':
      return [a[0] + a[4] + a[8]]
    case 'det':
      return [
        a[0] * (a[4] * a[8] - a[5] * a[7]) -
          a[1] * (a[3] * a[8] - a[5] * a[6]) +
          a[2] * (a[3] * a[7] - a[4] * a[6]),
      ]
    case 'inverse':
      return inverseMatrix(a, 3)
    case 'transpose':
      return trans(a)
    case 'iterate': {
      if (!Number.isInteger(c[0]) || c[0] < 0 || c[0] > 12) throw Error('Use 0–12 iterations.')
      let r = [1, 0, 0, 0, 1, 0, 0, 0, 1]
      for (let i = 0; i < c[0]; i++)
        r = product(
          a.map((x) => x * b[0]),
          r,
        )
      return r
    }
    case 'bind':
    case 'contract': {
      const matrix = axes.flatMap((i) => mv(trans(a.slice(i * 9, i * 9 + 9)), b))
      return op === 'bind' ? matrix : mv(matrix, c)
    }
    default:
      return args.flat()
  }
}
export function vertex(
  field: MetricField,
  site: Site,
  op: string,
  args: (Located | number)[],
  steps: number,
  spend: (n: number) => void,
) {
  if (
    field.frame.coordinates.length !== 2 ||
    site.point.length !== 2 ||
    !site.point.every(Number.isFinite) ||
    !Number.isInteger(steps) ||
    steps < 4 ||
    steps > 128
  )
    throw Error('Use two surface coordinates and 4–128 integration steps.')
  coframe(modelAt(field, site.point).g.data)
  const special = ['pass', 'joinSheets', 'subtractSheets', 'entry', 'traceAxes'].includes(op)
  const types = args
    .map((a) =>
      typeof a === 'number'
        ? 's'
        : a.unit === '1' && a.slots.every((s) => s.frame.coordinates.length === 3)
          ? (kind(a) ?? '?')
          : '?',
    )
    .join('')
  const spec = Object.hasOwn(signatures, op)
    ? signatures[op]
    : op === 'pass' && args.length === 1
      ? types + ':' + types
      : ''
  const [required, out] = spec.split(':')
  if (!special && (!out || required !== types))
    throw Error('Unknown vertex operation or incompatible ports for ' + op + '.')
  const frame = frameAt(site),
    arrivals: Arrival[] = []
  const values = args.map((a) => {
    if (typeof a === 'number') return tensor([], [a])
    if (a.site.metric !== site.metric) throw Error('Each wire must remain in the same metric.')
    if (!a.slots.length || same(a.site.point, site.point)) {
      arrivals.push({ from: a.name, angle: 0, drift: 0 })
      return tensor(a.slots, a.data, a.unit)
    }
    spend(steps)
    const { data, angle, drift } = wireTransport(field, a.site.point, site.point, steps)
    arrivals.push({ from: a.name, angle, drift })
    return carry(a, site, [data[0], data[1], data[3], data[4]])
  })
  const value = special
    ? sheetOperation(op, values)
    : tensor(
        slots[out].map((dual) => ({ frame, dual })),
        compute(
          op,
          values.map((t) => t.data),
        ),
      )
  return { value, arrivals }
}
