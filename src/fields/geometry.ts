import {
  type Frame,
  type Tensor,
  tensor,
  compatible,
  inverseMetric,
  changeIndex,
  contract,
  lineProjection,
} from './slots.ts'

export type Result = Tensor & { name: string; op: string; inputs: string[]; line: number }
const list = (s: string) => s.split(',').map((x) => x.trim())
function numbers(s: string) {
  return list(s).map((x) => {
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(x) || !Number.isFinite(+x))
      throw Error('Expected a finite number.')
    return Number(x)
  })
}
export function geometry(source: string) {
  if (source.length > 32000) throw Error('Limit geometry source to 32,000 characters.')
  const frames = new Map<string, Frame>(),
    nodes = new Map<string, Result>()
  function frame(name: string) {
    const f = frames.get(name)
    if (!f) throw Error('Declare frame ' + name + ' first.')
    return f
  }
  for (const [index, text] of source.split('\n').entries()) {
    const row = text.split('#')[0].trim()
    if (!row) continue
    try {
      if (nodes.size + frames.size >= 64) throw Error('Use at most 64 declarations.')
      const declaration = row.match(/^frame\s+([A-Za-z]\w*)\(([^()]+)\)\s*([+-])$/)
      const call = row.match(/^([A-Za-z]\w*)\s*=\s*([A-Za-z]\w*)\((.*)\)$/)
      const name = declaration?.[1] ?? call?.[1]
      if (!name) throw Error('Expected frame V(x,y) + or name = operation(...).')
      if (frames.has(name) || nodes.has(name)) throw Error('Duplicate name ' + name)
      if (declaration) {
        const coordinates = list(declaration[2])
        if (
          coordinates.length < 2 ||
          coordinates.length > 4 ||
          new Set(coordinates).size !== coordinates.length ||
          coordinates.some((x) => !/^[A-Za-z]\w*$/.test(x))
        )
          throw Error('Choose 2–4 distinct coordinate names.')
        frames.set(name, { name, coordinates, orientation: declaration[3] === '+' ? 1 : -1 })
        continue
      }
      const [, , op, body] = call!
      const args = list(body),
        inputs: string[] = []
      function input(i: number) {
        const x = nodes.get(args[i])
        if (!x) throw Error('Unknown tensor ' + args[i])
        inputs.push(x.name)
        return x
      }
      function evaluate(): Tensor {
        if (op === 'tensor') {
          const fields = body.split(';').map((s) => s.trim())
          if (fields.length !== 3) throw Error('Use tensor(V V*; unit; entries).')
          const slots = fields[0]
            .split(/\s+/)
            .map((x) => ({ frame: frame(x.replace(/\*$/, '')), dual: x.endsWith('*') }))
          return tensor(slots, numbers(fields[2]), fields[1])
        }
        if (op === 'metric') {
          const fields = body.split(';').map((s) => s.trim())
          if (fields.length !== 2) throw Error('Use metric(V; entries).')
          const s = { frame: frame(fields[0]), dual: true }
          const g = tensor([s, s], numbers(fields[1]))
          inverseMetric(g)
          return g
        }
        if (op === 'inverse' && args.length === 1) return inverseMetric(input(0))
        if ((op === 'raise' || op === 'lower') && args.length === 3)
          return changeIndex(input(0), input(1), +args[2], op === 'raise')
        if (op === 'contract' && args.length === 3) return contract(input(0), +args[1], +args[2])
        if (op === 'project' && args.length === 3)
          return lineProjection(input(0), input(1), input(2))
        if ((op === 'add' || op === 'sub') && args.length === 2) {
          const a = input(0),
            b = input(1)
          compatible(a, b)
          return tensor(
            a.slots,
            a.data.map((x, i) => (op === 'add' ? x + b.data[i] : x - b.data[i])),
            a.unit,
          )
        }
        throw Error('Unknown operation or wrong input count for ' + op + '.')
      }
      const result = evaluate()
      nodes.set(name, { ...result, name, op, inputs, line: index + 1 })
    } catch (error) {
      throw Error('Line ' + (index + 1) + ' · ' + (error as Error).message)
    }
  }
  if (!nodes.size) throw Error('Define a tensor or metric.')
  return { frames: [...frames.values()], nodes: [...nodes.values()] }
}
