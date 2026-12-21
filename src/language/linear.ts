import {
  axesOf,
  slotsOf,
  shape,
  ordered,
  kindOf,
  fail,
  same,
  infer,
  type Node,
  type Space,
  type Slots,
  type Op,
} from './types.ts'
import { plan } from './wire.ts'

const axes = (n: Node) => axesOf(slotsOf(n))
function square(a: Node, spaces: Space[], line: number) {
  const [m, n] = shape(spaces, slotsOf(a))
  if (axes(a).length !== 2 || m !== n) fail(line, 'Expected a square rank-two tensor.')
}
function guard(a: Node, nodes: Map<string, Node>, spaces: Space[], line: number, explicit = false) {
  square(a, spaces, line)
  const known = [...nodes.values()].find(
    (n) => n.op === 'det' && n.args[0] === a.name && n.nonzeroLine,
  )
  if (known) {
    if (explicit) fail(line, 'Duplicate invertibility assumption.')
    return known
  }
  if (!explicit && [...nodes.values()].some((n) => n.op === 'symbol'))
    fail(line, 'Declare assume invertible(' + a.name + ') first.')
  const d: Node = {
    op: 'det',
    kind: 'scalar',
    slots: ordered([]),
    name: a.name + '.$det',
    args: [a.name],
    line,
    nonzeroLine: line,
  }
  if (nodes.size >= 40) fail(line, 'Use at most 40 definitions.')
  nodes.set(d.name, d)
  return d
}
export function assumeInvertible(
  key: string,
  nodes: Map<string, Node>,
  spaces: Space[],
  line: number,
) {
  const a = nodes.get(key)
  if (!a) fail(line, 'Declare ' + key + ' before assuming invertibility.')
  guard(a, nodes, spaces, line, true)
}

// Lower derived operators to ordinary graph nodes. Only the ordered minors
// require new arithmetic. Each contraction is checked by the index planner.
export function linearBinding(
  name: string,
  op: string,
  args: string[],
  argument: (key: string, index: number) => Pick<Node, 'name'>,
  expected: Slots | undefined,
  nodes: Map<string, Node>,
  spaces: Space[],
  domain: string | undefined,
  line: number,
) {
  if (
    ![
      'det',
      'minor',
      'adjugate',
      'inverse',
      'solve',
      'rebase',
      'flat',
      'sharp',
      'adjoint',
    ].includes(op)
  )
    return false
  if (!domain) fail(line, 'Declare domain Int or domain Rat for linear algebra.')
  if (!['det', 'minor', 'adjugate', 'flat'].includes(op) && domain !== 'Rat')
    fail(line, op + ' requires domain Rat.')
  const count = ['minor', 'adjoint'].includes(op)
    ? 3
    : ['solve', 'flat', 'sharp'].includes(op)
      ? 2
      : 1
  if (op === 'rebase' ? args.length < 2 : args.length !== count)
    fail(line, 'Wrong number of arguments for ' + op + '.')
  const operands = (op === 'minor' ? args.slice(0, 1) : args)
    .map(argument)
    .map((x) => nodes.get(x.name) ?? fail(line, 'Expected an earlier tensor.'))
  const a = operands[0]
  let serial = 0
  function emit(
    operation: Op,
    slots: Slots,
    inputs: string[],
    extra: Pick<Node, 'wire' | 'selection'> = {},
    id = name,
  ) {
    if (nodes.size >= 40) fail(line, 'Use at most 40 definitions after expansion.')
    if (id === name && expected) same(expected, slots, line, op)
    const node: Node = {
      name: id,
      op: operation,
      kind: kindOf(slots),
      slots,
      args: inputs,
      line,
      ...extra,
    }
    nodes.set(id, node)
    return node
  }
  const temp = () => name + '.' + serial++
  function contract(text: string, objects: Record<string, Node>, id = name) {
    const w = plan(text, line, spaces, (k) => objects[k])
    return emit(
      'wire',
      w.slots,
      w.args.map((k) => objects[k].name),
      { wire: w.wire },
      id,
    )
  }
  function adj(x: Node, id: string) {
    square(x, spaces, line)
    return emit(
      'adjugate',
      ordered(
        axes(x)
          .slice()
          .reverse()
          .map((s) => (s.endsWith('*') ? s.slice(0, -1) : s + '*')),
      ),
      [x.name],
      {},
      id,
    )
  }
  function inverse(x: Node, id: string) {
    const d = guard(x, nodes, spaces, line)
    const one = emit('scalar', ordered([]), ['1'], {}, temp())
    const r = emit('div', ordered([]), [one.name, d.name], {}, temp())
    const b = adj(x, temp())
    const ij = axes(b)
      .map((s, i) => (s.endsWith('*') ? '_' : '^') + 'i' + i)
      .join(',')
    return contract('r[] b[' + ij + '] -> ' + ij, { r, b }, id)
  }
  if (op === 'minor') {
    const [m, n] = shape(spaces, slotsOf(a))
    function indices(text: string, size: number) {
      const list = text.split(/\s+/)
      if (
        list.some((x) => !/^\d+$/.test(x) || +x < 1 || +x > size) ||
        new Set(list.map(Number)).size !== list.length
      )
        fail(line, 'Use distinct one-based minor indices within each axis.')
      return list.map((x) => +x - 1)
    }
    const rows = indices(args[1], m),
      cols = indices(args[2], n)
    if (axes(a).length !== 2 || rows.length !== cols.length)
      fail(line, 'Select a square minor of a rank-two tensor.')
    emit('minor', ordered([]), [a.name], { selection: { rows, cols } })
  } else if (op === 'det') {
    square(a, spaces, line)
    emit('det', ordered([]), [a.name])
  } else if (op === 'adjugate') adj(a, name)
  else if (op === 'inverse') inverse(a, name)
  else if (op === 'solve') {
    const b = operands[1],
      inv = inverse(a, temp())
    emit('apply', infer('apply', [inv, b], line), [inv.name, b.name])
  } else if (op === 'rebase') {
    const original = axes(a),
      bases = new Map<string, Node>(),
      inverses = new Map<string, Node>()
    for (const p of operands.slice(1)) {
      const old = slotsOf(p).upper
      if (
        p.kind !== 'map' ||
        !old ||
        bases.has(old) ||
        !original.some((s) => s.replace('*', '') === old)
      )
        fail(line, 'Use one basis map per affected original space.')
      guard(p, nodes, spaces, line)
      bases.set(old, p)
    }
    // Iterate over original slots even when new and old space names overlap.
    const affected = original
      .map((s, i) => ({ s, i }))
      .filter(({ s }) => bases.has(s.replace('*', '')))
    let t = a
    for (const [step, { s, i }] of affected.entries()) {
      const p = bases.get(s.replace('*', ''))!,
        lower = s.endsWith('*')
      if (!lower && !inverses.has(p.name)) inverses.set(p.name, inverse(p, temp()))
      const output = original.map((slot, j) => (slot.endsWith('*') ? '_' : '^') + 'i' + j)
      const input = output.slice()
      input[i] = lower ? '_k' : '^k'
      const basis = lower ? '^k,_i' + i : '^i' + i + ',_k'
      t = contract(
        't[' + input + '] b[' + basis + '] -> ' + output,
        { t, b: lower ? p : inverses.get(p.name)! },
        step === affected.length - 1 ? name : temp(),
      )
    }
  } else {
    function form(g: Node) {
      const [x, y] = axes(g)
      if (axes(g).length !== 2 || x !== y || !x.endsWith('*'))
        fail(line, 'Expected a covariant bilinear form on one space.')
    }
    const b = operands[1]
    if (op === 'adjoint') {
      const h = operands[2]
      form(b)
      form(h)
      guard(h, nodes, spaces, line)
      contract('g[^i,^j] a[^k,_j] h[_k,_l] -> ^i,_l', { g: inverse(b, temp()), a, h })
    } else {
      form(a)
      if (op === 'flat') contract('a[_i,_j] b[^j] -> _i', { a, b })
      else contract('g[^i,^j] b[_j] -> ^i', { g: inverse(a, temp()), b })
    }
  }
  return true
}
