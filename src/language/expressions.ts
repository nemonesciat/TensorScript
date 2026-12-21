import { linearBinding } from './linear.ts'
import { explicit, specialize, generate, mentions, substitute } from './generics.ts'
import {
  fail,
  infer,
  kindOf,
  literal,
  same,
  shape,
  typeName,
  type Node,
  type Op,
  type Slots,
  type Space,
} from './types.ts'
import { indexed } from './indices.ts'
import { operations, legacyOps } from './syntax.ts'
import { instantiate, type Binding, type Scope, type Template } from './functions.ts'

import { rationalLiteral } from './scalars.ts'
type Context = {
  topLevel: boolean
  domain?: 'Rat' | 'Int'
  params: string[]
  names: Scope
  functions: ReadonlyMap<string, Template>
  spaces: Space[]
  line: number
  origin?: Node['origin']
  lookup: (key: string) => Binding
}

// Split only at the current call boundary. Nested calls lower from left to right.
function argumentsOf(body: string, line: number) {
  if (!body.trim()) return []
  const args: string[] = []
  let start = 0,
    depth = 0
  for (let j = 0; j < body.length; j++) {
    if (body[j] === '(' || body[j] === '<') depth++
    if ((body[j] === ')' || body[j] === '>') && --depth < 0)
      fail(line, 'Unexpected closing parenthesis.')
    if (body[j] === ',' && depth === 0) {
      args.push(body.slice(start, j).trim())
      start = j + 1
    }
  }
  if (depth) fail(line, 'Unclosed argument list.')
  args.push(body.slice(start).trim())
  if (args.some((a) => !a)) fail(line, 'Empty argument.')
  return args
}

// Emit operands before their consumer. Nested calls require the source-bearing
// graph format because multiple nodes can share a single source line.
export function lowerExpression(
  expr: string,
  name: string,
  expected: Slots | undefined,
  context: Context,
) {
  const { names, functions, spaces, line, origin, lookup } = context
  let nested = false
  lower(expr, name, expected, 1)
  function lower(expr: string, name: string, expected: Slots | undefined, depth: number) {
    if (depth > 8) fail(line, 'Expression depth exceeds 8 calls.')
    if (names.size >= 40) fail(line, 'Use at most 40 definitions.')
    const call = /^(\w+)(?:<([^<>]*)>)?\s*\((.*)\)$/.exec(expr)
    let op: Op, args: string[]
    if (call) {
      const fn = origin ? undefined : functions.get(call[1])
      const keys = argumentsOf(call[3], line)
      if (!fn && call[2] !== undefined) fail(line, 'Only generic functions take space arguments.')
      const types = fn ? explicit(fn, call[2], spaces, line) : new Map<string, string>()
      if (!fn && (call[1] === 'dim' || call[1] === 'identity')) {
        if (keys.length !== 1) fail(line, call[1] + ' expects a single space.')
        const scalar = call[1] === 'dim'
        const axis = scalar ? null : keys[0]
        const slots = { upper: axis, lower: axis }
        if (expected) same(expected, slots, line, 'Annotation')
        names.set(name, {
          name,
          line,
          slots,
          kind: kindOf(slots),
          op: scalar ? 'scalar' : 'matrix',
          ...generate(call[1], keys[0], spaces, line),
        })
        return
      }
      const argument = (key: string, j: number) => {
        if (!key.includes('(')) return lookup(key)
        if (!spaces.length && !context.domain)
          fail(line, 'Declare a named space before nesting calls.')
        nested = true
        // Numeric-prefixed segments cannot equal local names or assertion keys.
        const path = name + '.' + (j + 1) + 'a'
        const type = fn ? [...fn.inputs.values()][j]?.slots : undefined
        const hint =
          type && fn && (!mentions(type, fn.params) || types.size)
            ? substitute(type, types)
            : undefined
        lower(key, path, hint, depth + 1)
        return names.get(path)!
      }
      if (fn) {
        if (keys.length !== fn.inputs.size)
          fail(line, fn.name + ' expects ' + fn.inputs.size + ' arguments.')
        const args = keys.map(argument)
        const instance = specialize(fn, args, types, spaces, line)
        instantiate(instance, args, names, name, line, expected)
        return
      }
      if (
        context.topLevel &&
        linearBinding(name, call[1], keys, argument, expected, names, spaces, context.domain, line)
      )
        return
      const found = operations.find((s) => s === call[1])
      if (!found) fail(line, 'Unknown operation ' + call[1] + '.')
      if (!context.domain && !spaces.length && !legacyOps.includes(found))
        fail(line, found + ' requires a named space declaration.')
      op = found
      if (op === 'div' && context.domain !== 'Rat') fail(line, 'Division requires domain Rat.')
      if (context.domain === 'Rat' && (op === 'ord' || op === 'primePart'))
        fail(line, 'Valuations require domain Int.')
      if (literal(op)) args = keys
      else {
        if (keys.length !== (['trace', 'asRow', 'asColumn'].includes(op) ? 1 : 2))
          fail(line, 'Wrong argument count for ' + op + '.')
        args = keys.map(argument).map((x) => x.name)
      }
    } else {
      const lowered = indexed(expr, line, (s) => lookup(s).kind)
      op = lowered.op
      args = lowered.args
    }
    let slots: Slots
    if (literal(op)) {
      if ((spaces.length || context.domain) && !expected && op !== 'scalar')
        fail(line, 'Give ' + name + ' a type, for example x : V, f : V* or A : V -> W.')
      slots =
        expected ??
        (op === 'scalar'
          ? { upper: null, lower: null }
          : { upper: 'Z3', lower: op === 'matrix' ? 'Z3' : null })
      if (op !== 'tensor' && kindOf(slots) !== (op === 'matrix' ? 'map' : op))
        fail(line, op + ' cannot construct ' + typeName(slots) + '.')
      if (mentions(slots, context.params))
        fail(
          line,
          'A fixed literal cannot depend on a generic dimension. Pass a typed argument or use identity.',
        )
      const [m, n] = shape(spaces, slots)
      if (m * n > 16384) fail(line, 'Tensor exceeds 16384 components.')
      if (args.length !== m * n)
        fail(
          line,
          typeName(slots) + ' needs ' + m * n + ' entries (' + m + ' rows × ' + n + ' columns).',
        )
      args = args.map((s, j) => {
        if (context.domain === 'Rat') return rationalLiteral(s, line)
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
      slots = infer(
        op,
        args.map((key) => names.get(key) ?? lookup(key)),
        line,
      )
      if (expected) same(expected, slots, line, 'Annotation')
    }
    const node: Node = { name, kind: kindOf(slots), op, args, line }
    if (spaces.length || context.domain) node.slots = slots
    if (origin) node.origin = origin
    if (names.size >= 40) fail(line, 'Use at most 40 definitions.')
    names.set(name, node)
  }
  return nested
}
