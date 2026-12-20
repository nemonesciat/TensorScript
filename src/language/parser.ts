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

const legacyOps = ['matrix', 'vector', 'apply', 'add', 'sub', 'compose']
const operations: Op[] = [
  'matrix',
  'vector',
  'apply',
  'add',
  'sub',
  'compose',
  'scalar',
  'covector',
  'pair',
  'trace',
  'pull',
  'outer',
]
function checkName(name: string, line: number) {
  if (!/^[A-Za-z]\w{0,31}$/.test(name) || name === 'assert')
    fail(
      line,
      'Use a unique ASCII name starting with a letter, at most 32 characters. The word assert is reserved.',
    )
}

function annotation(text: string, line: number, spaces: Space[]): Slots {
  const parts = text.split(/\s*->\s*/)
  const space = (s: string) => {
    if (!spaces.some((p) => p.name === s))
      fail(line, 'Unknown space ' + s + '. Declare it above the calculations.')
    return s
  }
  if (parts.length === 2) return { lower: space(parts[0]), upper: space(parts[1]) }
  if (text === 'Int') return { upper: null, lower: null }
  return text.endsWith('*')
    ? { upper: null, lower: space(text.slice(0, -1)) }
    : { upper: space(text), lower: null }
}

export function compile(source: string): Program {
  if (typeof source !== 'string' || source.length > 65536)
    fail(0, 'Use at most 65536 characters of source.')

  const rows = source.split(/\r\n?|\n/)
  if (rows.length > 2048) fail(0, 'Use at most 2048 lines.')
  const names = new Map<string, Node>(),
    spaces: Space[] = [],
    checks: Check[] = []
  rows.forEach((raw, i) => {
    const line = i + 1,
      text = raw.split('#', 1)[0].trim()
    if (!text) return
    const lookup = (key: string) =>
      names.get(key) ?? fail(line, 'Define ' + key + ' on an earlier line.')
    function fresh(key: string) {
      checkName(key, line)
      if (names.has(key) || spaces.some((s) => s.name === key))
        fail(line, key + ' is already defined.')
    }
    const declaration = /^space\s+(\w+)\s*=\s*(\d+)$/.exec(text)
    if (declaration) {
      const [, key, size] = declaration
      fresh(key)
      if (key === 'Int' || names.size || spaces.length >= 12)
        fail(line, 'Declare up to 12 spaces before calculations. Int is reserved for scalars.')
      if (!/^[1-8]$/.test(size)) fail(line, 'Use a dimension from 1 to 8.')
      spaces.push({ name: key, dimension: Number(size), line })
      return
    }
    const assertion = /^assert\s+(\w+)\s*=\s*(\w+)$/.exec(text)
    if (assertion) {
      const [, left, right] = assertion
      if (checks.length >= 20) fail(line, 'Use at most 20 assertions.')
      same(slotsOf(lookup(left)), slotsOf(lookup(right)), line, 'Equality')
      checks.push({ left, right, line })
      return
    }
    const definition = /^(\w+)(?:\s*:\s*([^=]+))?\s*=\s*(.+)$/.exec(text)
    if (!definition) fail(line, 'Use a definition or assert left = right.')
    const [, name, tag, expr] = definition
    fresh(name)
    if (names.size >= 40) fail(line, 'Use at most 40 definitions.')
    if (!spaces.length && (tag || expr.includes('[')))
      fail(line, 'Declare a named space first, for example space V = 3.')
    const expected = tag ? annotation(tag.trim(), line, spaces) : undefined
    const call = /^(\w+)\s*\(([^()]*)\)$/.exec(expr)
    let op: Op, args: string[]
    if (call) {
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
      if (kindOf(slots) !== (op === 'matrix' ? 'map' : op))
        fail(line, op + ' cannot construct ' + typeName(slots) + '.')
      const [m, n] = shape(spaces, slots)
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
      if (args.length !== (op === 'trace' ? 1 : 2))
        fail(line, 'Wrong argument count for ' + op + '.')
      slots = infer(op, args.map(lookup), line)
      if (expected) same(expected, slots, line, 'Annotation')
    }
    const node: Node = { name, kind: kindOf(slots), op, args, line }
    if (spaces.length) node.slots = slots
    names.set(name, node)
  })
  if (!spaces.length && source.length > 32768)
    fail(0, 'Use at most 32768 characters of legacy source.')
  if (!names.size) fail(0, 'Define at least one value.')
  const nodes = [...names.values()]
  return spaces.length
    ? { format: 'tensorscript/2', spaces, nodes, checks }
    : { format: 'tensorscript/1', nodes, checks }
}
