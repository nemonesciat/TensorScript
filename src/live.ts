import { delayed, replay, tickAt, clockAt } from './fields/delay.ts'
import { labs, type LiveKind } from './fields/live.ts'

type Value = { kind: LiveKind; data: number[] }
type Operation = { inputs: LiveKind[]; out: LiveKind; run: (...args: number[][]) => number[] }
const scalar: LiveKind = 'scalar',
  vector: LiveKind = 'vector',
  map: LiveKind = 'map'
const operations = new Map<string, Operation>(labs)
operations.set('scalar', { inputs: [scalar], out: scalar, run: (a) => a })
operations.set('vector', {
  inputs: [scalar, scalar, scalar],
  out: vector,
  run: (...args) => args.flat(),
})
operations.set('matrix', { inputs: Array(9).fill(scalar), out: map, run: (...args) => args.flat() })
operations.set('trace', { inputs: [map], out: scalar, run: (a) => [a[0] + a[4] + a[8]] })
operations.set('det', {
  inputs: [map],
  out: scalar,
  run: ([a, b, c, d, e, f, g, h, i]) => [
    a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g),
  ],
})
operations.set('apply', {
  inputs: [map, vector],
  out: vector,
  run: (a, v) => [0, 3, 6].map((i) => a[i] * v[0] + a[i + 1] * v[1] + a[i + 2] * v[2]),
})
operations.set('norm', { inputs: [vector], out: scalar, run: (v) => [Math.hypot(...v)] })

// Named results can be declared in any order. Each statement runs once per tick.
export function live(source: string, t: number) {
  if (!Number.isFinite(t) || Math.abs(t) > 2 || source.length > 16000)
    throw Error('Use −2 ≤ t ≤ 2 and at most 16000 characters.')
  const defs = new Map<string, { op: string; args: string[]; line: number }>()
  for (const [i, line] of source.split(/\r?\n/).entries()) {
    if (!line.trim() || line.trim().startsWith('#')) continue
    const m = /^([A-Za-z]\w*)\s*=\s*(\w+)\(([^()]*)\)$/.exec(line.split('#')[0].trim())
    if (!m || m[1] === 't' || defs.has(m[1]) || !operations.has(m[2]))
      throw Error('Line ' + (i + 1) + ' · expected a fresh name and a supported live operation.')
    defs.set(m[1], { op: m[2], args: m[3].split(',').map((x) => x.trim()), line: i + 1 })
  }
  if (!defs.size || defs.size > 64) throw Error('Use 1–64 statements.')
  const frames = replay(source, t, (t, read) => {
    const values = new Map<string, Value>(),
      pending = new Set<string>()
    function visit(name: string): Value {
      if (name === 't') return { kind: scalar, data: [t] }
      if (/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(name) && Number.isFinite(+name))
        return { kind: scalar, data: [+name] }
      if (values.has(name)) return values.get(name)!
      const d = defs.get(name)
      if (!d || pending.has(name)) throw Error((d ? 'Cycle through ' : 'Unknown input ') + name)
      pending.add(name)
      const spec = operations.get(d.op)!
      if (spec.inputs.length !== d.args.length)
        throw Error(name + ' expects ' + spec.inputs.length + ' inputs.')
      const args = (delayed(d.op) ? d.args.slice(0, 1) : d.args).map((key, i) => {
        const v = visit(key)
        if (v.kind !== spec.inputs[i])
          throw Error(
            'Line ' + d.line + ' · ' + name + ' input ' + (i + 1) + ' needs ' + spec.inputs[i],
          )
        return v.data
      })
      const result = {
        kind: spec.out,
        data: delayed(d.op) ? read(name, args[0], d.args[1], spec.out) : spec.run(...args),
      }
      if (!result.data.every(Number.isFinite)) throw Error('Nonfinite value at ' + name)
      values.set(name, result)
      pending.delete(name)
      return result
    }
    return Array.from(defs, ([name, d]) => {
      const v = visit(name)
      return { name, ...d, kind: v.kind, value: v.data }
    })
  })
  const recurrent = frames.some((n) => delayed(n.op))
  return {
    t,
    ...(recurrent ? { tick: tickAt(t), clock: clockAt(tickAt(t)) } : {}),
    nodes: frames.map(({ value, ...d }) => ({ ...d, data: value })),
  }
}
