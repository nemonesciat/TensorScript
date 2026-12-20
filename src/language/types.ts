/** A vector has an upper slot, a covector a lower slot, a map both.
 * No metric or implicit identification of a module with its dual. */
export type Space = { name: string; dimension: number; line: number }
export type Slots = { upper: string | null; lower: string | null }
export type Kind = 'map' | 'vector' | 'covector' | 'scalar'
export type Op =
  | 'matrix'
  | 'vector'
  | 'covector'
  | 'scalar'
  | 'add'
  | 'sub'
  | 'apply'
  | 'compose'
  | 'pair'
  | 'pull'
  | 'outer'
  | 'trace'
  | 'mul'
  | 'asRow'
  | 'asColumn'
  | 'copy'
export type Node = {
  name: string
  kind: Kind
  op: Op
  args: string[]
  line: number
  slots?: Slots
  origin?: { id: string; step: number }
  stack?: { fn: string; line: number }[]
}
export type Check = { left: string; right: string; line: number }
export type Program = { nodes: Node[]; checks: Check[] } & (
  | { format: 'tensorscript/1' }
  | { format: 'tensorscript/2'; spaces: Space[] }
  | { format: 'tensorscript/3'; spaces: Space[]; source: string }
)
export type Result = { values: Record<string, string[]>; checks: boolean[] }
export function fail(line: number, reason: string): never {
  throw Error((line ? 'Line ' + line + ' · ' : '') + reason)
}
export function literal(op: Op) {
  return op === 'matrix' || op === 'vector' || op === 'scalar' || op === 'covector'
}
export function kindOf({ upper, lower }: Slots): Kind {
  return upper ? (lower ? 'map' : 'vector') : lower ? 'covector' : 'scalar'
}
export function typeName({ upper, lower }: Slots) {
  return upper ? (lower ? lower + ' -> ' + upper : upper) : lower ? lower + '*' : 'Int'
}
export function slotsOf(node: Pick<Node, 'kind' | 'slots'>): Slots {
  return node.slots ?? { upper: 'Z3', lower: node.kind === 'map' ? 'Z3' : null }
}
export function shape(spaces: Space[], slots: Slots): [number, number] {
  function size(name: string | null) {
    if (!name) return 1
    if (!spaces.length && name === 'Z3') return 3
    const space = spaces.find((s) => s.name === name)
    if (!space) throw Error('Undeclared space ' + name)
    return space.dimension
  }
  return [size(slots.upper), size(slots.lower)]
}
export function dimensions(p: Program, node: Node) {
  return shape(p.format !== 'tensorscript/1' ? p.spaces : [], slotsOf(node))
}
export function describe(p: Program, node: Node) {
  if (!node.slots) return node.kind
  const [m, n] = dimensions(p, node)
  return typeName(node.slots) + ' · ' + m + '×' + n
}

export function same(a: Slots, b: Slots, line: number, operation: string) {
  if (a.upper !== b.upper || a.lower !== b.lower)
    fail(
      line,
      operation + ' needs matching types. Found ' + typeName(a) + ' and ' + typeName(b) + '.',
    )
}

// Contraction is permitted exactly when the disappearing slots are dual.
export function infer(
  op: Op,
  inputs: Pick<Node, 'kind' | 'slots' | 'name'>[],
  line: number,
): Slots {
  const [x, y] = inputs,
    a = slotsOf(x)
  if (op === 'trace') {
    if (x.kind !== 'map' || a.upper !== a.lower)
      fail(line, 'Trace requires an endomorphism. Found ' + typeName(a) + '.')
    return { upper: null, lower: null }
  }
  if (op === 'asRow' || op === 'asColumn') {
    if (x.kind !== (op === 'asRow' ? 'vector' : 'covector'))
      fail(line, op + ' requires ' + (op === 'asRow' ? 'a vector' : 'a covector'))
    return { upper: a.lower, lower: a.upper }
  }
  const b = slotsOf(y)
  if (op === 'add' || op === 'sub') {
    same(a, b, line, op)
    return a
  }
  const signature: Partial<Record<Op, [Kind, Kind]>> = {
    mul: ['scalar', 'scalar'],
    apply: ['map', 'vector'],
    compose: ['map', 'map'],
    pair: ['covector', 'vector'],
    pull: ['covector', 'map'],
    outer: ['vector', 'covector'],
  }
  const expected = signature[op]
  if (!expected || x.kind !== expected[0] || y.kind !== expected[1])
    fail(
      line,
      op +
        ' expects (' +
        expected?.join(', ') +
        '). Received (' +
        typeName(a) +
        ', ' +
        typeName(b) +
        ').',
    )
  if (a.lower !== b.upper)
    fail(
      line,
      'Cannot contract ' +
        x.name +
        ' with ' +
        y.name +
        '. The lower slot needs ' +
        a.lower +
        ' but the upper slot supplies ' +
        b.upper +
        '.',
    )
  return { upper: a.upper, lower: b.lower }
}
