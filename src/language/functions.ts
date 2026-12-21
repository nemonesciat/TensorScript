import { formals } from './generics.ts'
import { literal, fail, same, slotsOf, kindOf, type Node, type Slots, type Space } from './types.ts'
import { annotation, checkName, operations } from './syntax.ts'

export type Scope = Map<string, Node>
export type Binding = Pick<Node, 'name' | 'kind' | 'slots'>
export type Template = {
  name: string
  inputs: Map<string, Binding>
  output: Slots
  body: Scope
  params: string[]
  types?: string[]
  result?: string
}

// Parameters provide types only. They are replaced by caller references before execution.
export function header(text: string, line: number, spaces: Space[]): Template {
  const match = /^def\s+(\w+)(?:<([^<>]*)>)?\s*\(([^()]*)\)\s*:\s*(.+)$/.exec(text)
  if (!match || !spaces.length) fail(line, 'Declare spaces first, then use def F(x : V) : W.')
  const [, name, vars, params, tag] = match
  const formal = formals(vars, spaces, line)
  if (formal.includes(name))
    fail(line, 'A function and its space parameter must have different names.')
  spaces = spaces.concat(formal.map((name) => ({ name, line, dimension: 1 })))
  checkName(name, line)
  if (
    operations.some((op) => op === name) &&
    !['div', 'mul', 'asRow', 'asColumn', 'tensor', 'ord', 'primePart'].includes(name)
  )
    fail(line, 'Cannot redefine ' + name + '.')
  return {
    name,
    params: formal,
    inputs: parameters(params, line, spaces),
    output: annotation(tag, line, spaces),
    body: new Map(),
  }
}

export function parameters(params: string, line: number, spaces: Space[]) {
  const inputs: Map<string, Binding> = new Map()
  for (const param of params.split(',')) {
    const part = /^\s*(\w+)\s*:\s*(.+)$/.exec(param.trim())
    if (!part) fail(line, 'Give each parameter a name and type.')
    const key = part[1]
    checkName(key, line)
    if (inputs.has(key)) fail(line, 'Duplicate parameter ' + key + '.')
    if (inputs.size >= 8) fail(line, 'Use at most 8 parameters.')
    const slots = annotation(part[2], line, spaces)
    inputs.set(key, { name: key, kind: kindOf(slots), slots })
  }
  return inputs
}

// Only previous declarations can be called. Expand checked primitives with
// fresh dotted paths that cannot collide with source identifiers.
export function instantiate(
  fn: Template,
  args: Binding[],
  dest: Scope,
  name: string,
  line: number,
  expected?: Slots,
) {
  if (args.length !== fn.inputs.size)
    fail(line, fn.name + ' expects ' + fn.inputs.size + ' arguments.')
  if (expected) same(expected, fn.output, line, 'Annotation')
  const bindings = new Map<string, string>()
  let i = 0
  for (const [key, param] of fn.inputs) {
    const input = args[i++]
    same(slotsOf(param), slotsOf(input), line, fn.name + ' argument ' + key)
    bindings.set(key, input.name)
  }
  if (dest.size + fn.body.size > 40)
    fail(line, 'Expansion of ' + fn.name + ' exceeds 40 definitions.')
  for (const n of fn.body.values()) {
    const path = n.name === fn.result ? name : name + '.' + n.name
    const stack = [
      { fn: fn.name, line, ...(fn.types ? { types: fn.types } : {}) },
      ...(n.stack ?? []),
    ]
    if (stack.length > 8) fail(line, 'Call depth exceeds 8.')
    const actual = literal(n.op) ? n.args.slice() : n.args.map((key) => bindings.get(key)!)
    dest.set(path, { ...n, name: path, args: actual, stack })
    bindings.set(n.name, path)
  }
}
