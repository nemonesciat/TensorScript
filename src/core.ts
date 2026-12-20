/** TensorScript 0.1. The graph stores decimal strings so JSON never rounds integers. */
export type Kind = 'map' | 'vector'
export type Node = {
  name: string
  kind: Kind
  op: 'matrix' | 'vector' | 'add' | 'sub' | 'compose' | 'apply'
  args: string[]
  line: number
}
export type Program = {
  format: 'tensorscript/1'
  nodes: Node[]
  checks: { left: string; right: string; line: number }[]
}
export type Result = { values: Record<string, string[]>; checks: boolean[] }

const MAX_LINES = 2048
const MAX_SOURCE = 32768
function fail(line: number, message: string): never {
  throw new Error((line ? 'Line ' + line + ' · ' : '') + message)
}

function identifier(value: unknown, line: number): string {
  if (
    typeof value !== 'string' ||
    value.length > 32 ||
    !/^[A-Za-z][A-Za-z0-9_]*$/.test(value) ||
    value === 'assert'
  )
    fail(
      line,
      'Expected a name of up to 32 ASCII letters, digits or underscores starting with a letter. The word assert is reserved.',
    )
  return value
}

function reference(names: Map<string, Node>, name: unknown, line: number): Kind {
  const key = identifier(name, line)
  const node = names.get(key)
  if (!node || node.line >= line) fail(line, 'Define ' + key + ' on an earlier line.')
  return node.kind
}

// Both the source reader and JSON reader use this type checker.
function bind(
  names: Map<string, Node>,
  line: number,
  key: unknown,
  op: unknown,
  raw: unknown,
  canonical: boolean,
): Node {
  const name = identifier(key, line)
  if (names.has(name))
    fail(line, name + ' was already defined on line ' + names.get(name)!.line + '.')
  if (names.size >= 40) fail(line, 'Use at most 40 definitions.')
  if (
    op !== 'matrix' &&
    op !== 'vector' &&
    op !== 'add' &&
    op !== 'sub' &&
    op !== 'apply' &&
    op !== 'compose'
  )
    fail(line, 'Unknown operation. Choose matrix, vector, add, sub, compose or apply.')
  const count = op === 'matrix' ? 9 : op === 'vector' ? 3 : 2
  if (!Array.isArray(raw) || raw.length !== count)
    fail(line, op + ' requires ' + count + ' arguments.')
  let kind: Kind
  let args: string[]
  if (op === 'matrix' || op === 'vector') {
    kind = op === 'matrix' ? 'map' : 'vector'
    args = Array.from(raw, (value: unknown, i) => {
      if (typeof value !== 'string' || !/^[+-]?[0-9]{1,12}$/.test(value))
        fail(line, 'Argument ' + (i + 1) + ' needs a signed decimal integer of at most 12 digits.')
      const decimal = BigInt(value).toString()
      if (canonical && value !== decimal)
        fail(line, 'Use canonical integer strings in JSON, e.g. ' + decimal + '.')
      return decimal
    })
  } else {
    args = Array.from(raw, (value) => identifier(value, line))
    const [a, b] = args.map((value) => reference(names, value, line))
    if (op === 'add' || op === 'sub') {
      if (a !== b) fail(line, op + ' requires two maps or two vectors.')
      kind = a
    } else {
      kind = op === 'apply' ? 'vector' : 'map'
      if (a !== 'map' || b !== kind)
        fail(line, op + ' expects (map, ' + kind + '), received (' + a + ', ' + b + ').')
    }
  }
  const node: Node = { name, kind, op, args, line }
  names.set(name, node)
  return node
}

function check(
  names: Map<string, Node>,
  checks: Program['checks'],
  line: number,
  a: unknown,
  b: unknown,
) {
  if (checks.length >= 20) fail(line, 'Use at most 20 assertions.')
  const left = identifier(a, line),
    right = identifier(b, line)
  if (reference(names, left, line) !== reference(names, right, line))
    fail(line, 'Equality requires matching types.')
  checks.push({ left, right, line })
}

export function compile(source: string): Program {
  if (typeof source !== 'string' || source.length > MAX_SOURCE)
    fail(0, 'Use at most 32768 characters of source.')
  const lines = source.split(/\r\n?|\n/)
  if (lines.length > MAX_LINES) fail(0, 'Use at most 2048 lines.')
  const names = new Map<string, Node>(),
    checks: Program['checks'] = []
  lines.forEach((raw, i) => {
    const line = i + 1
    const text = raw.split('#', 1)[0].trim()
    if (!text) return
    const assertion = /^assert\s+(\w+)\s*=\s*(\w+)$/.exec(text)
    if (assertion) {
      check(names, checks, line, assertion[1], assertion[2])
      return
    }
    const def = /^(\w+)\s*=\s*(\w+)\s*\(([^()]*)\)$/.exec(text)
    if (!def)
      fail(
        line,
        'Use name = operation(arguments) or assert left = right. Assign nested calls to separate names.',
      )
    bind(
      names,
      line,
      def[1],
      def[2],
      def[3].split(',').map((s) => s.trim()),
      false,
    )
  })
  if (!names.size) fail(0, 'Define a map or vector first.')
  return { format: 'tensorscript/1', nodes: [...names.values()], checks }
}

function record(value: unknown, fields: string[]): Record<string, unknown> {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value) ||
    Object.keys(value).length !== fields.length ||
    !fields.every((k) => Object.hasOwn(value, k))
  )
    fail(0, 'Expected exactly these fields: ' + fields.join(', ') + '.')
  return value as Record<string, unknown>
}

/** Validate parsed JSON, recompute all types and detach the graph from the input. */
export function readProgram(value: unknown): Program {
  const r = record(value, ['format', 'nodes', 'checks'])
  if (r.format !== 'tensorscript/1') fail(0, 'Expected format tensorscript/1.')
  if (
    !Array.isArray(r.nodes) ||
    !r.nodes.length ||
    r.nodes.length > 40 ||
    !Array.isArray(r.checks) ||
    r.checks.length > 20
  )
    fail(0, 'Expected 1–40 nodes and 0–20 assertions.')
  const names = new Map<string, Node>(),
    checks: Program['checks'] = [],
    used = new Set<number>()
  let previous = 0
  function position(line: unknown) {
    if (
      typeof line !== 'number' ||
      !Number.isInteger(line) ||
      line <= previous ||
      line > MAX_LINES ||
      used.has(line)
    )
      fail(0, 'Line numbers must be unique, ordered integers in 1–2048.')
    previous = line
    used.add(line)
    return line
  }
  for (const raw of r.nodes) {
    const n = record(raw, ['name', 'kind', 'op', 'args', 'line'])
    const node = bind(names, position(n.line), n.name, n.op, n.args, true)
    if (node.kind !== n.kind)
      fail(node.line, 'Declared type disagrees with inferred ' + node.kind + '.')
  }
  previous = 0
  for (const raw of r.checks) {
    const a = record(raw, ['left', 'right', 'line'])
    check(names, checks, position(a.line), a.left, a.right)
  }
  return { format: 'tensorscript/1', nodes: [...names.values()], checks }
}

export function print(program: Program): string {
  const p = readProgram(program)
  const lines: string[] = []
  for (const n of p.nodes) lines[n.line - 1] = n.name + ' = ' + n.op + '(' + n.args.join(', ') + ')'
  for (const a of p.checks) lines[a.line - 1] = 'assert ' + a.left + ' = ' + a.right
  return lines.join('\n')
}

const bound = 10n ** 256n
export function evaluate(program: Program): Result {
  const p = readProgram(program)
  const memory = new Map<string, bigint[]>()
  for (const { name, op, args, line } of p.nodes) {
    let out: bigint[]
    if (op === 'matrix' || op === 'vector') out = args.map((s) => BigInt(s))
    else {
      const [a, b] = args.map((key) => memory.get(key)!)
      if (op === 'add' || op === 'sub') out = a.map((x, i) => (op === 'add' ? x + b[i] : x - b[i]))
      else {
        // Compose in row order. Applying to a vector is the one-column case.
        const cols = b.length / 3
        out = b.map((_, i) => {
          const row = 3 * Math.floor(i / cols),
            col = i % cols
          return a[row] * b[col] + a[row + 1] * b[col + cols] + a[row + 2] * b[col + 2 * cols]
        })
      }
    }
    if (out.some((x) => x >= bound || x <= -bound))
      fail(line, name + ' exceeds 256 digits per component.')
    memory.set(name, out)
  }
  const values = Object.fromEntries([...memory].map(([name, v]) => [name, v.map(String)]))
  return {
    values,
    checks: p.checks.map(({ left, right }) => values[left].every((s, i) => s === values[right][i])),
  }
}
