/** Real coordinate tensors. Metric coefficients are dimensionless in this dialect. */
export type Frame = { name: string; coordinates: string[]; orientation: 1 | -1 }
export type Slot = { frame: Frame; dual: boolean }
export type Tensor = { slots: Slot[]; unit: string; data: number[] }
export function slotName(s: Slot) {
  return s.frame.name + (s.dual ? '*' : '')
}
export function sameFrame(a: Frame, b: Frame) {
  return (
    a.name === b.name &&
    a.orientation === b.orientation &&
    String(a.coordinates) === String(b.coordinates)
  )
}
export function tensor(slots: Slot[], data: number[], unit = '1'): Tensor {
  if (!/^(1|[A-Za-z]\w{0,23})$/.test(unit)) throw Error('Use one unit label or 1.')
  const size = slots.reduce((a, s) => a * s.frame.coordinates.length, 1)
  if (size > 16384 || slots.length > 8 || size !== data.length || !data.every(Number.isFinite))
    throw Error('Expected ' + size + ' finite components within the 16384 entry, eight-slot limit.')
  return { slots, data, unit }
}
export function compatible(a: Tensor, b: Tensor) {
  if (a.unit !== b.unit)
    throw Error('Different units ' + a.unit + ' and ' + b.unit + '. Convert explicitly.')
  if (
    a.slots.length !== b.slots.length ||
    a.slots.some((s, i) => s.dual !== b.slots[i].dual || !sameFrame(s.frame, b.slots[i].frame))
  )
    throw Error('Match named spaces, orientation and variance before combining tensors.')
}

export function inverseMatrix(data: number[], n: number) {
  const scale = Math.max(...data.map(Math.abs))
  const rows = Array.from({ length: n }, (_, i) =>
    Array.from({ length: 2 * n }, (_, j) =>
      j < n ? data[i * n + j] / scale : Number(j === i + n),
    ),
  )
  for (let i = 0; i < n; i++) {
    let k = i
    for (let j = i + 1; j < n; j++) if (Math.abs(rows[j][i]) > Math.abs(rows[k][i])) k = j
    const pivot = rows[k][i]
    if (!(Math.abs(pivot) > 1e-12))
      throw Error(
        'Singular or ill-conditioned metric. Choose a regular point or change the metric.',
      )
    ;[rows[k], rows[i]] = [rows[i], rows[k]]
    rows[i] = rows[i].map((x) => x / pivot)
    for (let j = 0; j < n; j++)
      if (j !== i) {
        const factor = rows[j][i]
        rows[j] = rows[j].map((x, h) => x - factor * rows[i][h])
      }
  }
  const result = rows.flatMap((row) => row.slice(n).map((x) => x / scale))
  if (!result.every(Number.isFinite)) throw Error('Metric inverse overflow.')
  return result
}
export function inverseMetric(g: Tensor) {
  const [a, b] = g.slots
  if (g.slots.length !== 2 || !a.dual || !b.dual || !sameFrame(a.frame, b.frame) || g.unit !== '1')
    throw Error('Expected a dimensionless covariant metric on one space.')
  const n = a.frame.coordinates.length
  if (g.data.some((x, i) => x !== g.data[(i % n) * n + Math.floor(i / n)]))
    throw Error('The metric must be symmetric.')
  return tensor(
    g.slots.map((s) => ({ ...s, dual: false })),
    inverseMatrix(g.data, n),
  )
}

function stride(t: Tensor, i: number) {
  return t.slots.slice(i + 1).reduce((p, s) => p * s.frame.coordinates.length, 1)
}
export function changeIndex(t: Tensor, g: Tensor, index: number, raise: boolean) {
  const i = index - 1,
    s = t.slots[i]
  if (!Number.isInteger(i) || !s || s.dual !== raise)
    throw Error(raise ? 'Raise a lower slot.' : 'Lower an upper slot.')
  const inv = inverseMetric(g)
  if (!sameFrame(s.frame, g.slots[0].frame))
    throw Error('Metric belongs to another space. Use a metric on ' + s.frame.name + '.')
  const a = raise ? inv : g,
    n = s.frame.coordinates.length,
    h = stride(t, i)
  const data = t.data.map((_, k) => {
    const r = Math.floor(k / h) % n
    let sum = 0
    for (let j = 0; j < n; j++) sum += a.data[r * n + j] * t.data[k + (j - r) * h]
    return sum
  })
  return tensor(
    t.slots.map((x, j) => (j === i ? { ...x, dual: !raise } : x)),
    data,
    t.unit,
  )
}
export function contract(t: Tensor, left: number, right: number) {
  const i = left - 1,
    j = right - 1,
    a = t.slots[i],
    b = t.slots[j]
  if (!a || !b || i === j || !sameFrame(a.frame, b.frame))
    throw Error('Contract two distinct slots on the same named space.')
  if (a.dual === b.dual)
    throw Error('Contraction needs opposite variance. Raise or lower one slot first.')
  const slots = t.slots.filter((_, k) => k !== i && k !== j)
  const n = a.frame.coordinates.length,
    p = stride(t, i),
    q = stride(t, j)
  const data = Array<number>(t.data.length / (n * n)).fill(0)
  let out = 0
  for (let k = 0; k < t.data.length; k++) {
    if (Math.floor(k / p) % n || Math.floor(k / q) % n) continue
    for (let r = 0; r < n; r++) data[out] += t.data[k + r * (p + q)]
    out++
  }
  return tensor(slots, data, t.unit)
}
export function lineProjection(x: Tensor, u: Tensor, g: Tensor) {
  if (
    x.slots.length !== 1 ||
    u.slots.length !== 1 ||
    x.slots[0].dual ||
    u.slots[0].dual ||
    !sameFrame(x.slots[0].frame, u.slots[0].frame)
  )
    throw Error('Project two vectors in the same space.')
  const scale = Math.max(...u.data.map(Math.abs))
  if (!scale) throw Error('Zero direction.')
  const v = { ...u, data: u.data.map((a) => a / scale) }
  const w = changeIndex(v, g, 1, false).data
  const dot = (a: number[]) => w.reduce((s, b, i) => s + b * a[i], 0)
  const d = dot(v.data)
  if (Math.abs(d) <= 1e-12 * Math.hypot(...w) * Math.hypot(...v.data))
    throw Error('Null or nearly null direction. Supply a separate complement.')
  return tensor(
    x.slots,
    v.data.map((a) => (a * dot(x.data)) / d),
    x.unit,
  )
}
