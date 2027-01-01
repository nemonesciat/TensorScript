// One serial chain, one handoff. Times are nonnegative integer nanoseconds.
type ChainInput = {
  widths: number[]
  columns: number
  bytesPerEntry?: number
  limitBytes?: number
  timing?: { cpu: number[]; gpu: number[]; upload: number[] }
}
function bounded(n: number, lo: number, hi: number) {
  if (!Number.isSafeInteger(n) || n < lo || n > hi)
    throw Error('Expected integer from ' + lo + ' to ' + hi)
  return n
}
export function chainPlacement(input: ChainInput) {
  if (
    !input ||
    Object.keys(input).some(
      (k) => !['widths', 'columns', 'bytesPerEntry', 'timing', 'limitBytes'].includes(k),
    )
  )
    throw Error('Unknown chain option')
  const { widths, columns, bytesPerEntry = 4, limitBytes = Number.MAX_SAFE_INTEGER, timing } = input
  if (!Array.isArray(widths) || widths.length < 2 || widths.length > 33)
    throw Error('Expected 2..33 widths')
  for (const width of widths) bounded(width, 1, 1000000)
  bounded(columns, 1, 1000000)
  bounded(bytesPerEntry, 1, 16)
  bounded(limitBytes, 0, Number.MAX_SAFE_INTEGER)
  if (timing !== undefined) {
    if (!timing || Object.keys(timing).some((k) => !['cpu', 'gpu', 'upload'].includes(k)))
      throw Error('Unknown timing component')
    for (const key of ['cpu', 'gpu', 'upload'] as const) {
      const xs = timing[key]
      if (!Array.isArray(xs) || xs.length !== widths.length - Number(key !== 'upload'))
        throw Error('Expected a duration per stage or cut')
      for (const t of xs) bounded(t, 0, 1000000000000)
    }
  }
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)
  const cuts = widths.map((width, cut) => {
    const bytes = width * columns * bytesPerEntry
    const ns = timing
      ? sum(timing.cpu.slice(0, cut)) + timing.upload[cut] + sum(timing.gpu.slice(cut))
      : null
    return { cut, width, bytes, natsPerColumn: Math.log(width), ns, allowed: bytes <= limitBytes }
  })
  const legal = cuts.filter((x) => x.allowed)
  const smallest = Math.min(...legal.map((x) => x.width))
  const fastest = Math.min(...legal.map((x) => x.ns ?? Infinity))
  const price = legal.filter((x) => x.width === smallest).map((x) => x.cut)
  const predicted = legal.filter((x) => x.ns === fastest).map((x) => x.cut)
  const frontier = legal
    .filter(
      (x) =>
        !legal.some(
          (y) =>
            y.bytes <= x.bytes &&
            (y.ns ?? 0) <= (x.ns ?? 0) &&
            (y.bytes < x.bytes || (y.ns ?? 0) < (x.ns ?? 0)),
        ),
    )
    .map((x) => x.cut)
  return {
    status: legal.length ? 'ok' : 'infeasible',
    cuts,
    price,
    predicted,
    frontier,
    minimumBytes: Math.min(...cuts.map((x) => x.bytes)),
  }
}
