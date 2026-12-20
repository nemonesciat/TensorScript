import { tensor, compatible, contract, inverseMatrix, type Tensor, type Frame } from './slots.ts'
import type { Site } from './diagram.ts'

// Each slot carries a surface plane and optional fixed directions.
function local(site: Site, n: number): Frame {
  return {
    name: '@' + site.metric + '(' + site.point.join(',') + ')',
    coordinates: Array.from({ length: n }, (_, i) => 'e' + (i + 1)),
    orientation: 1,
  }
}
export function sheetAt(site: Site, signature: string, unit: string, entries: string) {
  const axes = signature.split(/\s+/)
  if (axes.length > 8 || axes.some((x) => !/^([2-9]|1[0-2])[ud]$/.test(x)))
    throw Error('Use up to eight slots such as 2u 2d.')
  const slots = axes.map((x) => ({ frame: local(site, +x.slice(0, -1)), dual: x.endsWith('d') }))
  const size = slots.reduce((a, s) => a * s.frame.coordinates.length, 1)
  if (size > 16384) throw Error('Limit sheets to 16384 components.')
  const data = Array<number>(size).fill(0),
    seen = new Set<number>()
  if (entries !== '0')
    for (const item of entries.split(',')) {
      const pair = item.trim().match(/^(\d+)=([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)$/)
      if (!pair || +pair[1] < 1 || +pair[1] > size || seen.has(+pair[1]))
        throw Error('Use distinct one-based component=value pairs.')
      seen.add(+pair[1])
      data[+pair[1] - 1] = +pair[2]
    }
  return tensor(slots, data, unit)
}
export function carry(t: Tensor, site: Site, Q: number[]) {
  const [a, b, c, d] = inverseMatrix(Q, 2)
  let data = t.data,
    h = data.length
  for (const slot of t.slots) {
    const n = slot.frame.coordinates.length
    h /= n
    const m = slot.dual ? [a, c, b, d] : Q
    data = data.map((x, k) => {
      const i = Math.floor(k / h) % n
      if (i >= 2) return x
      const j = k - i * h
      return m[2 * i] * data[j] + m[2 * i + 1] * data[j + h]
    })
  }
  return tensor(
    t.slots.map((s) => ({ frame: local(site, s.frame.coordinates.length), dual: s.dual })),
    data,
    t.unit,
  )
}
export function seamAt(t: Tensor, site: Site, Q: number[]) {
  const [a, b, c, d] = Q
  if (
    Q.length !== 4 ||
    !(
      Math.max(Math.abs(a * a + c * c - 1), Math.abs(b * b + d * d - 1), Math.abs(a * b + c * d)) <=
      1e-10
    )
  )
    throw Error('Use an orthogonal 2 by 2 seam in local orthonormal frames.')
  return carry(t, site, Q)
}
export function sheetOperation(op: string, values: Tensor[]) {
  const [a, b] = values
  if (op === 'pass' && values.length === 1) return a
  if ((op === 'joinSheets' || op === 'subtractSheets') && values.length === 2) {
    compatible(a, b)
    return tensor(
      a.slots,
      a.data.map((x, i) => (op === 'joinSheets' ? x + b.data[i] : x - b.data[i])),
      a.unit,
    )
  }
  if (op === 'entry' || op === 'traceAxes') {
    const ix = values.slice(1).map((x) => {
      if (x.slots.length || x.unit !== '1' || !Number.isInteger(x.data[0]))
        throw Error('Expected integer indices.')
      return x.data[0]
    })
    if (op === 'traceAxes' && ix.length === 2) {
      const [i, j] = ix
      if (a.slots[i - 1] && a.slots[j - 1] && a.slots[i - 1].dual === a.slots[j - 1].dual)
        return contract(
          { ...a, slots: a.slots.map((s, k) => (k === j - 1 ? { ...s, dual: !s.dual } : s)) },
          i,
          j,
        )
      return contract(a, i, j)
    }
    if (op === 'entry' && ix.length === a.slots.length) {
      let k = 0
      for (const [i, s] of a.slots.entries()) {
        const n = s.frame.coordinates.length
        if (ix[i] < 1 || ix[i] > n) throw Error('Component outside sheet.')
        k = k * n + ix[i] - 1
      }
      return tensor([], [a.data[k]], a.unit)
    }
  }
  throw Error('Incompatible sheet operation ' + op)
}
