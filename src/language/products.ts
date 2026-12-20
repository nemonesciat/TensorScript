import { formals, matchInputs, mentions } from './generics.ts'
import { parameters, type Binding, type Scope } from './functions.ts'
import { operations } from './syntax.ts'
import { fail, same, slotsOf, type Slots, type Space } from './types.ts'

// A finite product has no single tensor shape. Lower its projections to ordinary
// typed copies so the evaluator, component debugger and Lean share one graph.
export class Products {
  schemas = new Map<string, { name: string; params: string[]; inputs: Map<string, Binding> }>()
  private instances = new WeakMap<Scope, Map<string, Map<string, Binding>>>()

  has(scope: Scope, name: string) {
    return this.schemas.has(name) || this.instances.get(scope)?.has(name)
  }

  declare(text: string, line: number, spaces: Space[], fresh: (key: string) => void) {
    if (this.schemas.size >= 16) fail(line, 'Use at most 16 structures.')
    const match = /^structure\s+(\w+)(?:<([^<>]*)>)?\s*\(([^()]*)\)$/.exec(text)
    if (!match || !spaces.length)
      fail(line, 'Declare spaces first, then use structure Probe(point : V, form : V*).')
    const [, name, vars, params] = match
    const formal = formals(vars, spaces, line)
    const inputs = parameters(
      params,
      line,
      spaces.concat(formal.map((name) => ({ name, line, dimension: 1 }))),
    )
    for (const key of formal)
      if (key === name || ![...inputs.values()].some((field) => mentions(slotsOf(field), [key])))
        fail(line, 'Structure parameter ' + key + ' needs a distinct name and a field.')
    fresh(name)
    if (operations.some((op) => op === name) || name === 'Int')
      fail(line, 'Reserved constructor ' + name + '.')
    this.schemas.set(name, { name, params: formal, inputs })
  }

  field(scope: Scope, key: string) {
    const parts = /^(\w+)\.(\w+)$/.exec(key)
    return parts ? this.instances.get(scope)?.get(parts[1])?.get(parts[2]) : undefined
  }

  bind(
    scope: Scope,
    name: string,
    expr: string,
    line: number,
    lookup: (s: string) => Binding,
    expected?: Slots,
  ) {
    const projection = /^(\w+)\.(\w+)$/.exec(expr)
    if (projection) {
      const input = this.field(scope, expr)
      if (!input) fail(line, 'Unknown structure field ' + expr + '.')
      if (expected) same(expected, slotsOf(input), line, 'Field')
      scope.set(name, {
        name,
        kind: input.kind,
        slots: slotsOf(input),
        op: 'copy',
        args: [input.name],
        line,
      })
      return true
    }
    const call = /^(\w+)\s*\(([^()]*)\)$/.exec(expr)
    if (!call) return false
    const schema = this.schemas.get(call[1])
    if (!schema) return false
    if (expected) fail(line, 'A structure needs a field projection before use as a tensor.')
    const args = call[2].split(',').map((s) => s.trim())
    if (args.length !== schema.inputs.size)
      fail(line, call[1] + ' expects ' + schema.inputs.size + ' fields.')
    if (scope.size + args.length > 40) fail(line, 'Structure exceeds 40 definitions.')
    const fields = new Map<string, Binding>()
    let i = 0
    const values = args.map(lookup)
    matchInputs(schema, values, new Map(), line)
    for (const [key, type] of schema.inputs) {
      const value = values[i++]
      const field = { ...type, slots: slotsOf(value), name: name + '.' + key }
      fields.set(key, field)
      scope.set(field.name, { ...field, op: 'copy', args: [value.name], line })
    }
    if (!this.instances.has(scope)) this.instances.set(scope, new Map())
    this.instances.get(scope)!.set(name, fields)
    return true
  }
}
