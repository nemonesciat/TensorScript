/** A vector has an upper slot, a covector a lower slot, a map both.
 * No metric or implicit identification of a module with its dual. */
export type Space = { name: string; dimension: number; line: number }
export type Slots = { axes?: string[]; upper: string | null; lower: string | null }
export type Kind = 'tensor' | 'map' | 'vector' | 'covector' | 'scalar'
export type Op =
  | 'det'
  | 'minor'
  | 'adjugate'
  | 'symbol'
  | 'tensor'
  | 'wire'
  | 'ord'
  | 'primePart'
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
  | 'div'
  | 'mul'
  | 'asRow'
  | 'asColumn'
  | 'copy'
export type Wire = { order: string[]; sizes: number[]; free: number; inputs: number[][] }
export type Node = {
  selection?: { rows: number[]; cols: number[] }
  extension?: 'Int'
  nonzeroLine?: number
  swaps?: { i: number; j: number; sign: 1 | -1; line: number }[]
  wire?: Wire
  name: string
  kind: Kind
  op: Op
  args: string[]
  line: number
  slots?: Slots
  origin?: { id: string; step: number }
  generator?: { kind: 'identity' | 'dim'; space: string }
  stack?: { fn: string; line: number; types?: string[] }[]
}
export type Check = {
  action?: 'expand' | 'simplify' | 'prove'
  quantifier?: 'forall' | 'exists'
  left: string
  right: string
  line: number
}
export type Program = { nodes: Node[]; checks: Check[] } & (
  | { format: 'tensorscript/1' }
  | { format: 'tensorscript/2'; spaces: Space[] }
  | { format: 'tensorscript/4'; domain: 'Int' | 'Rat'; spaces: Space[]; source: string }
  | { format: 'tensorscript/3'; spaces: Space[]; source: string }
)
export type Result = { values: Record<string, string[]>; checks: boolean[] }
export function fail(line: number, reason: string): never {
  throw Error((line ? 'Line ' + line + ' · ' : '') + reason)
}
export function literal(op: Op) {
  return (
    op === 'tensor' || op === 'matrix' || op === 'vector' || op === 'scalar' || op === 'covector'
  )
}

export function axesOf(s: Slots): string[] {
  return s.axes ?? [...(s.upper ? [s.upper] : []), ...(s.lower ? [s.lower + '*'] : [])]
}
export function ordered(axes: string[]): Slots {
  if (axes.length === 0) return { upper: null, lower: null }
  if (axes.length === 1)
    return axes[0].endsWith('*')
      ? { lower: axes[0].slice(0, -1), upper: null }
      : { upper: axes[0], lower: null }
  if (axes.length === 2 && !axes[0].endsWith('*') && axes[1].endsWith('*'))
    return { upper: axes[0], lower: axes[1].slice(0, -1) }
  return { upper: null, lower: null, axes }
}
export function sizesOf(p: Program, n: Node) {
  return axesOf(slotsOf(n)).map((a) =>
    p.format === 'tensorscript/1'
      ? 3
      : p.spaces.find((s) => s.name === a.replace('*', ''))!.dimension,
  )
}
export function kindOf({ upper, lower, axes }: Slots): Kind {
  if (axes) return 'tensor'
  return upper ? (lower ? 'map' : 'vector') : lower ? 'covector' : 'scalar'
}
export function typeName({ upper, lower, axes }: Slots) {
  if (axes) return '[' + axes.join(' ') + ']'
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
  if (slots.axes) {
    const d = slots.axes.map((a) => size(a.replace('*', '')))
    return [d.slice(0, -1).reduce((x, y) => x * y, 1), d.at(-1)!]
  }
  return [size(slots.upper), size(slots.lower)]
}
export function dimensions(p: Program, node: Node) {
  return shape(p.format !== 'tensorscript/1' ? p.spaces : [], slotsOf(node))
}
export function describe(p: Program, node: Node) {
  if (node.slots?.axes) return typeName(node.slots) + ' · ' + sizesOf(p, node).join('×')
  if (!node.slots) return node.kind
  const [m, n] = dimensions(p, node)
  return (
    (node.kind === 'scalar' && p.format === 'tensorscript/4' ? p.domain : typeName(node.slots)) +
    ' · ' +
    m +
    '×' +
    n
  )
}

export function same(a: Slots, b: Slots, line: number, operation: string) {
  if (typeName(a) !== typeName(b))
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
    div: ['scalar', 'scalar'],
    mul: ['scalar', 'scalar'],
    ord: ['scalar', 'scalar'],
    primePart: ['scalar', 'scalar'],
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
