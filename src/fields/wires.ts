import { worldSample, type WorldTensor } from './world.ts'

type Kind = WorldTensor['kind']
export type WireOp = 'apply' | 'compose' | 'bind' | 'add' | 'plus' | 'minus'
export type WireStep = { name: string; op: WireOp; args: [string, string] }
export type WireProgram = {
  format: 'tensorscript/wires/1'
  inputs: WorldTensor[]
  steps: WireStep[]
}
const signatures: Record<WireOp, [Kind, Kind, Kind]> = {
  apply: ['map', 'vector', 'vector'],
  compose: ['map', 'map', 'map'],
  bind: ['bilinear', 'vector', 'map'],
  add: ['vector', 'vector', 'vector'],
  plus: ['map', 'map', 'map'],
  minus: ['map', 'map', 'map'],
}
const descriptions: Record<WireOp, [string, string, string]> = {
  apply: ['Apply map', 'Transform a vector by a linear map.', 'apply(M, v)'],
  compose: ['Compose maps', 'Apply the right map first, then the left map.', 'compose(M, N)'],
  bind: [
    'Bind first input',
    'Fix the first argument of a bilinear map to obtain a linear map.',
    'bind(T, v)',
  ],
  add: ['Add vectors', 'Add two vectors component by component.', 'add(v, w)'],
  plus: ['Add maps', 'Add two linear maps component by component.', 'plus(M, N)'],
  minus: ['Subtract maps', 'Subtract the right map from the left map.', 'minus(M, N)'],
}
// Return fresh metadata so clients cannot mutate the evaluator's signatures.
export function wireOperations() {
  return {
    format: 'tensorscript/wire-operations/1' as const,
    operations: (Object.keys(signatures) as WireOp[]).map((key) => {
      const [a, b, output] = signatures[key]
      const [displayName, description, example] = descriptions[key]
      return {
        key,
        displayName,
        inputs: [a, b] as [Kind, Kind],
        output,
        frame: 'euclidean3' as const,
        description,
        example,
        evidence: 'numerical' as const,
      }
    }),
  }
}
export const isWireOp = (key: string): key is WireOp => Object.hasOwn(signatures, key)
export function wirePlan(
  from: Pick<WorldTensor, 'name' | 'kind'>,
  to: Pick<WorldTensor, 'name' | 'kind'>,
) {
  const a = from.kind,
    b = to.kind
  const op: WireOp =
    a === 'map' && b === 'map'
      ? 'compose'
      : a === 'vector' && b === 'vector'
        ? 'add'
        : a === 'bilinear' || b === 'bilinear'
          ? 'bind'
          : 'apply'
  const [first, second] =
    op === 'compose' || (a === 'vector' && b !== 'vector') ? [to, from] : [from, to]
  const [x, y, kind] = signatures[op]
  if (first.kind !== x || second.kind !== y)
    throw Error('Connect a bilinear tensor to a vector to bind its first input.')
  const args: [string, string] = [first.name, second.name]
  return { op, args, kind, expression: op + '(' + args.join(', ') + ')' }
}
// Row major, with output index first. The bound input is the middle slot.
export function wireValues(op: WireOp, a: number[], b: number[]) {
  const dot = (i: number, j: number, da: number, db: number) =>
    a[i] * b[j] + a[i + da] * b[j + db] + a[i + 2 * da] * b[j + 2 * db]
  switch (op) {
    case 'apply':
      return [0, 3, 6].map((i) => dot(i, 0, 1, 1))
    case 'compose':
      return [0, 3, 6].flatMap((i) => [0, 1, 2].map((j) => dot(i, j, 1, 3)))
    case 'bind':
      return [0, 9, 18].flatMap((i) => [0, 1, 2].map((j) => dot(i + j, 0, 3, 1)))
    case 'add':
    case 'plus':
      return a.map((v, i) => v + b[i])
    case 'minus':
      return a.map((v, i) => v - b[i])
  }
}
export function runWires(p: WireProgram) {
  if (
    p?.format !== 'tensorscript/wires/1' ||
    !Array.isArray(p.inputs) ||
    !Array.isArray(p.steps) ||
    p.inputs.length + p.steps.length > 512
  )
    throw Error('Expected up to 512 wire nodes.')
  const names = new Set<string>(),
    values = new Map<string, WorldTensor>(),
    pending = new Map<string, WireStep>()
  for (const item of [...p.inputs, ...p.steps]) {
    if (
      typeof item?.name !== 'string' ||
      !/^[a-zA-Z]\w{0,31}$/.test(item.name) ||
      names.has(item.name)
    )
      throw Error('Invalid or duplicate wire name.')
    names.add(item.name)
  }
  function put(t: WorldTensor) {
    worldSample(t, [0, 0, 0])
    values.set(t.name, t)
    return t
  }
  for (const t of p.inputs) put(t)
  for (const step of p.steps) {
    if (
      !isWireOp(step.op) ||
      !Array.isArray(step.args) ||
      step.args.length !== 2 ||
      step.args.some((x) => typeof x !== 'string')
    )
      throw Error('Invalid binary operation at ' + step.name)
    pending.set(step.name, step)
  }
  const visiting = new Set<string>()
  function visit(name: string): WorldTensor {
    const result = values.get(name)
    if (result) return result
    const s = pending.get(name)
    if (!s) throw Error('Missing wire input ' + name)
    if (visiting.has(name)) throw Error('Cycle at ' + name)
    visiting.add(name)
    const [a, b] = s.args.map(visit),
      [x, y, kind] = signatures[s.op]
    if (a.kind !== x || b.kind !== y) throw Error(name + ' expects ' + x + ' and ' + y)
    visiting.delete(name)
    return put({ name, frame: 'euclidean3', kind, values: wireValues(s.op, a.values, b.values) })
  }
  return p.steps.map((step) => visit(step.name))
}
