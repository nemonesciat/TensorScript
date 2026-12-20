import {
  axesOf,
  fail,
  ordered,
  same,
  shape,
  slotsOf,
  type Node,
  type Slots,
  type Space,
} from './types.ts'
import { checkName } from './syntax.ts'
import { checkWork } from './wire.ts'
import type { Binding, Template } from './functions.ts'

// A definition is checked once with distinct formal axes. One is a lower
// bound for sizing only. No literal can depend on a formal dimension.
export function formals(raw: string | undefined, spaces: Space[], line: number) {
  if (raw === undefined) return []
  const names = raw.split(',').map((s) => s.trim())
  if (names.length > 8) fail(line, 'Use at most eight space parameters.')
  for (const name of names) {
    checkName(name, line)
    if (
      name === 'Int' ||
      spaces.some((s) => s.name === name) ||
      names.indexOf(name) !== names.lastIndexOf(name)
    )
      fail(line, 'Space parameter ' + name + ' must be fresh.')
  }
  return names
}

export function mentions(slots: Slots, params: string[]) {
  return axesOf(slots).some((axis) => params.includes(axis.replace('*', '')))
}

type Substitution = Map<string, string>
export function substitute(slots: Slots, bindings: Substitution) {
  return ordered(
    axesOf(slots).map((axis) => {
      const key = axis.replace('*', '')
      return (bindings.get(key) ?? key) + (axis.endsWith('*') ? '*' : '')
    }),
  )
}

export function explicit(fn: Template, raw: string | undefined, spaces: Space[], line: number) {
  const bindings: Substitution = new Map()
  if (raw === undefined) return bindings
  const values = raw.split(',').map((s) => s.trim())
  if (values.length !== fn.params.length)
    fail(line, fn.name + ' needs ' + fn.params.length + ' space arguments.')
  values.forEach((v, i) => {
    if (!spaces.some((s) => s.name === v)) fail(line, 'Unknown space ' + v + '.')
    bindings.set(fn.params[i], v)
  })
  return bindings
}

// Infer by matching signed slots, never by comparing their sizes.
export function matchInputs(
  fn: Pick<Template, 'name' | 'inputs' | 'params'>,
  args: Binding[],
  bindings: Substitution,
  line: number,
) {
  let i = 0
  for (const [name, param] of fn.inputs) {
    const actual = slotsOf(args[i++])
    const axes = axesOf(actual)
    axesOf(slotsOf(param)).forEach((axis, j) => {
      const k = axis.replace('*', '')
      if (!fn.params.includes(k) || !axes[j]) return
      const value = axes[j].replace('*', '')
      const prior = bindings.get(k)
      if (prior && prior !== value)
        fail(
          line,
          fn.name +
            ' argument ' +
            name +
            ' binds ' +
            k +
            ' to ' +
            value +
            ' but it already denotes ' +
            prior +
            '. Supply an explicit map between distinct spaces.',
        )
      bindings.set(k, value)
    })
    same(substitute(slotsOf(param), bindings), actual, line, fn.name + ' argument ' + name)
  }
  for (const key of fn.params)
    if (!bindings.has(key))
      fail(line, 'Specify ' + key + ' explicitly in ' + fn.name + '<...>(...).')
}
export function specialize(
  fn: Template,
  args: Binding[],
  bindings: Substitution,
  spaces: Space[],
  line: number,
): Template {
  if (!fn.params.length) return fn
  matchInputs(fn, args, bindings, line)
  const apply = (s: string) => bindings.get(s) ?? s
  const inputs = new Map<string, Binding>()
  for (const [name, p] of fn.inputs)
    inputs.set(name, { ...p, slots: substitute(slotsOf(p), bindings) })
  const body = new Map<string, Node>()
  for (const [key, n] of fn.body) {
    const slots = substitute(slotsOf(n), bindings)
    const [m, k] = shape(spaces, slots)
    if (m * k > 16384) fail(line, fn.name + ' line ' + n.line + ' exceeds 16384 components.')
    const node = { ...n, slots }
    if (n.generator)
      Object.assign(node, generate(n.generator.kind, apply(n.generator.space), spaces, line))
    if (n.wire) {
      const sizes = n.wire.sizes.slice()
      n.wire.inputs.forEach((row, j) => {
        const ref = n.args[j]
        const axes = axesOf(slotsOf(inputs.get(ref) ?? body.get(ref)!))
        row.forEach((position, a) => {
          sizes[position] = spaces.find((s) => s.name === axes[a].replace('*', ''))!.dimension
        })
      })
      checkWork(sizes, n.wire.inputs, line)
      node.wire = { ...n.wire, sizes }
    }
    if (n.stack)
      node.stack = n.stack.map((frame) =>
        frame.types ? { ...frame, types: frame.types.map(apply) } : frame,
      )
    body.set(key, node)
  }
  return {
    ...fn,
    inputs,
    body,
    output: substitute(fn.output, bindings),
    types: fn.params.map(apply),
  }
}

export function generate(kind: 'identity' | 'dim', space: string, spaces: Space[], line: number) {
  const axis = spaces.find((s) => s.name === space)
  if (!axis) fail(line, 'Unknown space ' + space + ' in ' + kind + '.')
  const d = axis.dimension
  const args =
    kind === 'dim'
      ? [String(d)]
      : Array.from({ length: d * d }, (_, i) => (i % (d + 1) === 0 ? '1' : '0'))
  return { generator: { kind, space }, args }
}
