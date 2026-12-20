import { plan } from './wire.ts'
import { resolveImport } from './imports.ts'
import {
  fail,
  infer,
  kindOf,
  literal,
  same,
  shape,
  slotsOf,
  typeName,
  type Check,
  type Node,
  type Op,
  type Program,
  type Slots,
  type Space,
} from './types.ts'
import { indexed } from './indices.ts'
import { annotation, checkName, operations, legacyOps } from './syntax.ts'
import { header, instantiate, type Template } from './functions.ts'

export function compile(source: string): Program {
  if (typeof source !== 'string' || source.length > 65536)
    fail(0, 'Use at most 65536 characters of source.')

  const rows = source.split(/\r\n?|\n/)
  if (rows.length > 2048) fail(0, 'Use at most 2048 lines.')
  const global = new Map<string, Node>(),
    functions = new Map<string, Template>(),
    spaces: Space[] = [],
    checks: Check[] = []
  let current: Template | undefined
  function parseLine(raw: string, i: number, origin?: { id: string; step: number }) {
    const line = i + 1,
      text = raw.split('#', 1)[0].trim()
    if (!text) return
    const names = current?.body ?? global
    const lookup = (key: string) =>
      (/^[A-Za-z]\w*$/.test(key) ? names.get(key) : undefined) ??
      current?.inputs.get(key) ??
      fail(line, 'Define ' + key + ' on an earlier line.')
    function fresh(key: string) {
      checkName(key, line)
      if (
        names.has(key) ||
        current?.inputs.has(key) ||
        (!(origin && current) && (functions.has(key) || spaces.some((s) => s.name === key)))
      )
        fail(line, key + ' is already defined.')
    }

    if (!origin && /^import\s+/.test(text) && !/^import\s*[:=]/.test(text)) {
      if (current || global.size) fail(line, 'Import after spaces and before calculations.')
      const { id, source: body } = resolveImport(text, spaces, line)
      body.split('\n').forEach((row, k) => parseLine(row, i, { id, step: k + 1 }))
      return
    }
    if (/^def\s+/.test(text) && !/^def\s*[:=]/.test(text)) {
      if (current || global.size || functions.size >= 16)
        fail(line, 'Put up to 16 functions between spaces and calculations.')
      const fn = header(text, line, spaces)
      fresh(fn.name)
      current = fn
      return
    }
    if (text === 'end') {
      if (!current?.result) fail(line, 'Expected a function with a final return.')
      functions.set(current.name, current)
      current = undefined
      return
    }
    if (current?.result) fail(line, 'Close the function with end after return.')
    const declaration = /^space\s+(\w+)\s*=\s*(\d+)$/.exec(text)
    if (declaration) {
      if (current || functions.size) fail(line, 'Declare spaces before functions.')
      const [, key, size] = declaration
      fresh(key)
      if (key === 'Int' || names.size || spaces.length >= 12)
        fail(line, 'Declare up to 12 spaces before calculations. Int is reserved for scalars.')
      if (!/^[1-8]$/.test(size)) fail(line, 'Use a dimension from 1 to 8.')
      spaces.push({ name: key, dimension: Number(size), line })
      return
    }

    const quantified = /^assert\s+(forall|exists)\s+([^:]+):\s*([^=]+)=\s*(.+)$/.exec(text)
    if (quantified) {
      if (current || !spaces.length || checks.length >= 20 || names.size > 38)
        fail(line, 'A finite check needs named spaces and room for two nodes and an assertion.')
      const [, quantifier, indices, lhs, rhs] = quantified
      if (!indices.trim().match(/^[_^]/)) fail(line, 'Specify at least one signed free index.')
      function side(expr: string, key: string) {
        const { slots, args, wire } = plan(expr + ' -> ' + indices, line, spaces, lookup)
        const [m, n] = shape(spaces, slots)
        if (m * n > 16384) fail(line, 'Finite check exceeds 16384 components.')
        const name = key + '.' + (checks.length + 1)
        names.set(name, { name, slots, args, wire, op: 'wire', kind: kindOf(slots), line })
        return name
      }
      const left = side(lhs, 'left'),
        right = side(rhs, 'right')
      same(names.get(left)!.slots!, names.get(right)!.slots!, line, 'Quantified equality')
      checks.push({ line, left, right, quantifier: quantifier === 'forall' ? 'forall' : 'exists' })
      return
    }
    const assertion = /^assert\s+(\w+)\s*=\s*(\w+)$/.exec(text)
    if (assertion) {
      if (current) fail(line, 'Place assertions outside functions.')
      const [, left, right] = assertion
      if (checks.length >= 20) fail(line, 'Use at most 20 assertions.')
      same(slotsOf(lookup(left)), slotsOf(lookup(right)), line, 'Equality')
      checks.push({ left, right, line })
      return
    }

    const returning = current && /^return\s+/.test(text) && !/^return\s*[:=]/.test(text)
    if (returning && current) {
      const key = text.slice(6).trim()
      if (/^\w+$/.test(key)) {
        const parent = lookup(key)
        const slots = slotsOf(parent)
        same(current.output, slots, line, current.name + ' return')
        if ([...names.keys()].at(-1) === key) current.result = key
        else {
          if (names.size >= 40) fail(line, 'Use at most 40 definitions.')
          current.result = '$return'
          names.set(current.result, {
            name: current.result,
            line,
            kind: parent.kind,
            slots,
            op: 'copy',
            args: [key],
          })
        }
        return
      }
      current.result = '$return'
    }
    const definition = returning
      ? ['', '$return', '', text.slice(6).trim()]
      : /^(\w+)(?:\s*:\s*([^=]+))?\s*=\s*(.+)$/.exec(text)
    if (!definition) fail(line, 'Use a definition or assert left = right.')
    const [, name, tag, expr] = definition
    if (!returning) fresh(name)
    if (names.size >= 40) fail(line, 'Use at most 40 definitions.')
    if (!spaces.length && (tag || expr.includes('[')))
      fail(line, 'Declare a named space first, for example space V = 3.')
    const expected = returning
      ? current!.output
      : tag
        ? annotation(tag.trim(), line, spaces)
        : undefined

    if (expr.includes('->')) {
      const { slots, args, wire } = plan(expr, line, spaces, lookup)
      if (expected) same(expected, slots, line, 'Output')
      const [rows, cols] = shape(spaces, slots)
      if (rows * cols > 16384) fail(line, 'Tensor exceeds 16384 components.')
      names.set(name, {
        name,
        kind: kindOf(slots),
        line,
        slots,
        op: 'wire',
        wire,
        args,
        ...(origin ? { origin } : {}),
      })
      return
    }
    const call = /^(\w+)\s*\(([^()]*)\)$/.exec(expr)
    let op: Op, args: string[]
    if (call) {
      const fn = origin ? undefined : functions.get(call[1])
      if (fn) {
        const keys = call[2].trim() ? call[2].split(',').map((s) => s.trim()) : []
        instantiate(fn, keys.map(lookup), names, name, line, expected)
        return
      }
      const found = operations.find((s) => s === call[1])
      if (!found) fail(line, 'Unknown operation ' + call[1] + '.')
      if (!spaces.length && !legacyOps.includes(found))
        fail(line, found + ' requires a named space declaration.')
      op = found
      args = call[2].split(',').map((s) => s.trim())
    } else {
      const lowered = indexed(expr, line, (s) => lookup(s).kind)
      op = lowered.op
      args = lowered.args
    }
    let slots: Slots
    if (literal(op)) {
      if (spaces.length && !expected && op !== 'scalar')
        fail(line, 'Give ' + name + ' a type, for example x : V, f : V* or A : V -> W.')
      slots =
        expected ??
        (op === 'scalar'
          ? { upper: null, lower: null }
          : { upper: 'Z3', lower: op === 'matrix' ? 'Z3' : null })
      if (op !== 'tensor' && kindOf(slots) !== (op === 'matrix' ? 'map' : op))
        fail(line, op + ' cannot construct ' + typeName(slots) + '.')
      const [m, n] = shape(spaces, slots)
      if (m * n > 16384) fail(line, 'Tensor exceeds 16384 components.')
      if (args.length !== m * n)
        fail(
          line,
          typeName(slots) + ' needs ' + m * n + ' entries (' + m + ' rows × ' + n + ' columns).',
        )
      args = args.map((s, j) => {
        if (!/^[+-]?\d{1,12}$/.test(s))
          fail(
            line,
            'Argument ' + (j + 1) + ' needs a signed decimal integer of at most 12 digits.',
          )
        return BigInt(s).toString()
      })
    } else {
      if (args.length !== (['trace', 'asRow', 'asColumn'].includes(op) ? 1 : 2))
        fail(line, 'Wrong argument count for ' + op + '.')
      slots = infer(op, args.map(lookup), line)
      if (expected) same(expected, slots, line, 'Annotation')
    }
    const node: Node = { name, kind: kindOf(slots), op, args, line }
    if (spaces.length) node.slots = slots
    if (origin) node.origin = origin
    names.set(name, node)
  }
  rows.forEach((raw, i) => parseLine(raw, i))
  if (current) fail(rows.length, 'Missing end for ' + current.name + '.')
  if (!spaces.length && source.length > 32768)
    fail(0, 'Use at most 32768 characters of legacy source.')
  if (!global.size) fail(0, 'Define at least one value.')
  const nodes = [...global.values()]
  if (functions.size || nodes.some((n) => n.wire || n.op === 'tensor'))
    return { format: 'tensorscript/3', source, spaces, nodes, checks }
  return spaces.length
    ? { format: 'tensorscript/2', spaces, nodes, checks }
    : { format: 'tensorscript/1', nodes, checks }
}
