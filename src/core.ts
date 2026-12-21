import { exact, times, type Exact } from './language/scalars.ts'
export { scalarDomain } from './language/scalars.ts'
import { offsets } from './language/wire.ts'
export { axesOf, sizesOf } from './language/types.ts'
export { coordinates } from './language/wire.ts'
/** Public API. Source and JSON must pass the same parser and type rules. */
import { compile } from './language/parser.ts'
import { executeValidated, factors } from './language/runtime.ts'
import { dimensions, literal, fail, typeName, type Program, type Result } from './language/types.ts'
export { compile }
export { dimensions, describe, literal, slotsOf, typeName } from './language/types.ts'
export type { Program, Node, Kind, Result, Slots, Space } from './language/types.ts'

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

function id(value: unknown) {
  if (typeof value !== 'string' || !/^[A-Za-z]\w{0,31}$/.test(value))
    fail(0, 'Invalid graph identifier.')
  return value
}

/** Compare against a bounded, freshly compiled tree, independent of key order. */
export function matches(expected: unknown, actual: unknown): boolean {
  if (expected === actual) return true
  if (
    !expected ||
    !actual ||
    typeof expected !== 'object' ||
    typeof actual !== 'object' ||
    Array.isArray(expected) !== Array.isArray(actual)
  )
    return false
  if (Array.isArray(expected) && expected.length !== (actual as unknown[]).length) return false
  const keys = Object.keys(expected)
  return (
    keys.length === Object.keys(actual).length &&
    keys.every(
      (k) => Object.hasOwn(actual, k) && matches(Reflect.get(expected, k), Reflect.get(actual, k)),
    )
  )
}

export function callLabel(frame: { fn: string; types?: string[] }) {
  return frame.fn + (frame.types ? '<' + frame.types.join(', ') + '>' : '')
}

export function location(n: Program['nodes'][number]) {
  return [
    ...(n.stack ?? []).map((f) => callLabel(f) + ' @ ' + f.line),
    n.origin ? n.origin.id + ' line ' + n.origin.step : String(n.line),
  ].join(' → ')
}

// Decode to canonical source. Check supplied types and argument spelling
// against the inferred graph before exposing any node to an evaluator.
export function readProgram(value: unknown): Program {
  if ((value as { format?: unknown } | null)?.format === 'tensorscript/4') {
    const raw = record(value, ['format', 'domain', 'source', 'spaces', 'nodes', 'checks'])
    const p = compile(raw.source as string)
    if (!matches(p, raw)) fail(0, 'The domain or graph differs from its source.')
    return p
  }
  if ((value as { format?: unknown } | null)?.format === 'tensorscript/3') {
    const raw = record(value, ['format', 'source', 'spaces', 'nodes', 'checks'])
    const p = compile(raw.source as string)
    if (!matches(p, raw)) fail(0, 'The function graph differs from its source.')
    return p
  }
  const named = (value as { format?: unknown } | null)?.format === 'tensorscript/2'
  const keys = ['format', 'nodes', 'checks']
  if (named) keys.push('spaces')
  const raw = record(value, keys)
  if (!named && raw.format !== 'tensorscript/1') fail(0, 'Unsupported TensorScript graph version.')
  function list(field: string, lo: number, hi: number, fields: string[]) {
    const items = raw[field]
    if (!Array.isArray(items) || items.length < lo || items.length > hi)
      fail(0, 'Invalid number of ' + field + '.')
    let previous = 0
    return Array.from(items, (item) => {
      const entry = record(item, fields),
        line = entry.line
      if (
        typeof line !== 'number' ||
        !Number.isInteger(line) ||
        line <= previous ||
        line > 2048 ||
        lines[line - 1] !== undefined
      )
        fail(0, 'Line numbers must be unique, ordered integers in 1–2048.')
      previous = line
      return { entry, line }
    })
  }
  const lines: string[] = []
  if (named)
    for (const { entry, line } of list('spaces', 1, 12, ['line', 'name', 'dimension'])) {
      const d = entry.dimension
      if (typeof d !== 'number' || !Number.isInteger(d) || d < 1 || d > 8)
        fail(line, 'Invalid dimension.')
      lines[line - 1] = 'space ' + id(entry.name) + ' = ' + d
    }
  const fields = ['line', 'name', 'kind', 'op', 'args']
  if (named) fields.push('slots')
  const rows = list('nodes', 1, 40, fields)
  for (const { entry, line } of rows) {
    const args = entry.args
    if (
      !Array.isArray(args) ||
      args.length > 64 ||
      !Array.from(args).every(
        (s) => typeof s === 'string' && /^(?:[A-Za-z]\w{0,31}|0|-?[1-9]\d{0,11})$/.test(s),
      )
    )
      fail(line, 'Expected names or canonical integer strings.')
    let tag = ''
    if (named) {
      const s = record(entry.slots, ['upper', 'lower'])
      const slot = (x: unknown) => (x === null ? null : id(x))
      tag = ' : ' + typeName({ upper: slot(s.upper), lower: slot(s.lower) })
    }
    lines[line - 1] = id(entry.name) + tag + ' = ' + id(entry.op) + '(' + args.join(', ') + ')'
  }
  for (const { entry, line } of list('checks', 0, 20, ['line', 'left', 'right']))
    lines[line - 1] = 'assert ' + id(entry.left) + ' = ' + id(entry.right)
  const p = compile(lines.join('\n'))
  for (const [i, { entry, line }] of rows.entries()) {
    const n = p.nodes[i],
      s = entry.slots as Record<string, unknown>
    if (
      n.kind !== entry.kind ||
      (n.slots && (n.slots.upper !== s.upper || n.slots.lower !== s.lower))
    )
      fail(line, 'Inconsistent graph type.')
  }
  return p
}
export function print(program: Program): string {
  const p = readProgram(program),
    lines: string[] = []
  if ('source' in p) return p.source
  if (p.format === 'tensorscript/2')
    for (const s of p.spaces) lines[s.line - 1] = 'space ' + s.name + ' = ' + s.dimension
  for (const n of p.nodes)
    lines[n.line - 1] =
      n.name +
      (n.slots ? ' : ' + typeName(n.slots) : '') +
      ' = ' +
      n.op +
      '(' +
      n.args.join(', ') +
      ')'
  for (const a of p.checks) lines[a.line - 1] = 'assert ' + a.left + ' = ' + a.right
  return lines.join('\n')
}
export function evaluate(program: Program): Result {
  return executeValidated(readProgram(program))
}

/** Expand one exact component. Input and output offsets are zero-based. */
export function explain(program: Program, name: string, index: number) {
  const p = readProgram(program)
  const n = p.nodes.find((n) => n.name === name)
  if (!n) throw Error('Unknown object ' + name)
  const { values } = executeValidated(p)
  const [rows, cols] = dimensions(p, n)
  if (!Number.isInteger(index) || index < 0 || index >= rows * cols)
    throw Error('Component outside ' + name)
  const [a, b] = n.args
  const terms: { left: number; right?: number; factors?: number[]; value: string }[] = []
  if (
    n.op === 'det' ||
    n.op === 'minor' ||
    n.op === 'adjugate' ||
    n.op === 'div' ||
    n.op === 'ord' ||
    n.op === 'primePart'
  )
    return { value: values[name][index], terms }
  if (n.wire) {
    for (const indices of offsets(n.wire, index))
      terms.push({
        left: indices[0],
        factors: indices,
        value: String(
          indices.reduce<Exact>((v, j, k) => times(v, exact(values[n.args[k]][j])), 1n),
        ),
      })
  } else if (!literal(n.op)) {
    if (n.op === 'copy' || n.op === 'asRow' || n.op === 'asColumn')
      terms.push({ left: index, value: values[a][index] })
    else if (n.op === 'trace') {
      const size = Math.sqrt(values[a].length)
      for (let i = 0; i < size; i++)
        terms.push({ left: i * (size + 1), value: values[a][i * (size + 1)] })
    } else if (n.op === 'add' || n.op === 'sub')
      terms.push({ left: index, right: index, value: values[name][index] })
    else
      for (const [j, k] of factors(index, cols, values[a].length / rows))
        terms.push({
          left: j,
          right: k,
          value: String(times(exact(values[a][j]), exact(values[b][k]))),
        })
  }
  return { value: values[name][index], terms }
}
