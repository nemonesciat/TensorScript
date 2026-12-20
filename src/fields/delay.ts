// A finite synchronous replay. State is local to one evaluation, including seeks.
export const ticks = 24
export const tickAt = (t: number) => Math.round(((t + 2) * ticks) / 4)
export const clockAt = (k: number) => (4 * k) / ticks - 2
export const delayed = (op: string) => ['delayScalar', 'delayVector', 'delayMap'].includes(op)
export type ReadDelay = (name: string, initial: number[], next: string, kind: string) => number[]
type Output = { name: string; kind: string; value: number[] }

export function replay<T extends Output>(
  source: string,
  t: number,
  frame: (clock: number, read: ReadDelay) => T[],
) {
  if (!Number.isFinite(t) || Math.abs(t) > 2) throw Error('Clock outside −2…2.')
  const recurrent = /\bdelay(?:Scalar|Vector|Map)\s*\(/.test(source.replace(/#.*/g, ''))
  const end = recurrent ? tickAt(t) : 0
  const held = new Map<string, number[]>()
  for (let tick = 0; ; tick++) {
    const updates = new Map<string, { next: string; kind: string }>()
    const read: ReadDelay = (name, initial, next, kind) => {
      updates.set(name, { next, kind })
      return held.get(name)?.slice() ?? initial.slice()
    }
    try {
      const nodes = frame(recurrent ? clockAt(tick) : t, read)
      for (const [name, { next, kind }] of updates) {
        const input = nodes.find((n) => n.name === next)
        if (!input || input.kind !== kind || !input.value.every(Number.isFinite))
          throw Error(name + ' needs a named, finite ' + kind + ' on its Next port.')
        held.set(name, input.value.slice())
      }
      if (tick === end) return nodes
    } catch (error) {
      if (!recurrent) throw error
      throw Error('Tick ' + tick + ' · ' + (error as Error).message)
    }
  }
}

// A rank-one metric update and its inverse action on covector coefficients.
export function inducedMetric(v: number[], gain: number) {
  if (!Number.isFinite(gain) || gain < 0 || gain > 4) throw Error('Metric gain must lie in [0,4].')
  const scale = Math.hypot(1, ...v)
  if (!Number.isFinite(scale)) throw Error('Vector magnitude overflow.')
  const u = v.map((x) => x / scale)
  return u.flatMap((x, i) => u.map((y, j) => Number(i === j) + gain * (x * y)))
}
export function raiseMetric(g: number[], a: number[]) {
  const L = Array(9).fill(0) as number[],
    x = a.slice()
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j <= i; j++) {
      let s = g[i * 3 + j]
      if (s !== g[j * 3 + i] && Math.abs(s - g[j * 3 + i]) > 1e-12)
        throw Error('Expected a symmetric metric.')
      for (let k = 0; k < j; k++) s -= L[i * 3 + k] * L[j * 3 + k]
      if (i === j && !(s > 0)) throw Error('Expected a positive definite metric.')
      L[i * 3 + j] = i === j ? Math.sqrt(s) : s / L[j * 3 + j]
    }
    for (let j = 0; j < i; j++) x[i] -= L[i * 3 + j] * x[j]
    x[i] /= L[i * 3 + i]
  }
  for (let i = 2; i >= 0; i--) {
    for (let j = i + 1; j < 3; j++) x[i] -= L[j * 3 + i] * x[j]
    x[i] /= L[i * 3 + i]
  }
  return x
}
