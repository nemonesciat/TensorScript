import { surfaceSpec, surfaceProbe, integrateSurface } from './surface.ts'
import { exterior } from './exterior.ts'
import { integrate, patch, pulled, type Point } from './stokes.ts'
import { type Poly, parsePoly, plus, minus, partial, isZero, formatPoly, at } from './polynomial.ts'

type Term = { second?: number; component: number; axis: number; sign: number }
type Node = {
  name: string
  kind: string
  components: string[]
  labels: string[]
  line: number
  op: string
  input?: string
}
export type FieldProgram = {
  film?: ReturnType<typeof integrateSurface> & {
    spec: ReturnType<typeof surfaceSpec>
    alpha: string
    beta: string
  }
  integral?: ReturnType<typeof integrate> & {
    alpha: string
    beta: string
    patch: ReturnType<typeof patch>
  }
  chart: string
  vars: string[]
  nodes: Node[]
  checks: { left: string; right: string; pass: boolean }[]
}
type Data = { values: Poly[]; input?: Poly[]; plan?: Term[][] }
const data = new WeakMap<Node, Data>()
const term = (component: number, axis: number, sign = 1) => ({ component, axis, sign })
const pair = (i: number, j: number) => [term(j, i), term(i, j, -1)]

function derivative(
  op: string,
  kind: string,
  n: number,
  axis: number,
  count: number,
): [string, Term[][]] {
  const axes = Array.from({ length: n }, (_, i) => i)
  if (op === 'partial' && axis >= 0)
    return [kind, Array.from({ length: count }, (_, i) => [term(i, axis)])]
  if (kind === 'scalar' && op === 'hessian')
    return ['matrix', axes.flatMap((i) => axes.map((j) => [{ ...term(0, i), second: j }]))]
  if (kind === 'scalar' && op === 'laplacian')
    return ['scalar', [axes.map((i) => ({ ...term(0, i), second: i }))]]
  if (kind === 'scalar' && (op === 'grad' || op === 'd'))
    return [op === 'grad' ? 'vector' : 'form1', axes.map((i) => [term(0, i)])]
  if (kind === 'vector') {
    if (op === 'jacobian') return ['matrix', axes.flatMap((i) => axes.map((j) => [term(i, j)]))]
    if (op === 'div') return ['scalar', [axes.map((i) => term(i, i))]]
    if (op === 'curl' && n === 3) return ['vector', [pair(1, 2), pair(2, 0), pair(0, 1)]]
  }
  if (op === 'd' && kind === 'form1')
    return ['form2', n === 2 ? [pair(0, 1)] : [pair(0, 1), pair(0, 2), pair(1, 2)]]
  if (op === 'd' && kind === 'form2' && n === 3)
    return ['form3', [[term(2, 0), term(1, 1, -1), term(0, 2)]]]
  throw Error(
    'Unsupported ' +
      op +
      ' on ' +
      kind +
      ' in dimension ' +
      n +
      '. Check the input type and chart axes.',
  )
}

export function isFieldSource(source: string) {
  return /^\s*chart\s/.test(source.replace(/#[^\n]*/g, ''))
}
export function compileFields(source: string): FieldProgram {
  if (source.length > 131072) throw Error('Field source too long.')
  const lines = source
    .split('\n')
    .map((s, i) => ({ text: s.split('#')[0].trim(), line: i + 1 }))
    .filter((l) => l.text)
  const header = lines.shift()
  const chart = header?.text.match(/^chart\s+([A-Za-z]\w*)\s*\(([^()]*)\)$/)
  if (!chart) throw Error('Start with chart Cartesian(x,y) or chart Cartesian(x,y,z).')
  const vars = chart[2].split(',').map((x) => x.trim()),
    n = vars.length
  if (
    (n !== 2 && n !== 3) ||
    new Set(vars).size !== n ||
    vars.some((v) => !/^[a-zA-Z]\w{0,31}$/.test(v) || v === 'zero')
  )
    throw Error('Choose two or three distinct chart axes.')
  const pairs = vars.flatMap((v, i) => vars.slice(i + 1).map((w) => 'd' + v + ' ∧ d' + w))
  const labels = new Map([
    ['scalar', ['value']],
    ['vector', vars],
    ['matrix', vars.flatMap((i) => vars.map((j) => i + ',' + j))],
    ['form1', vars.map((v) => 'd' + v)],
    ['form2', pairs],
  ])
  if (n === 3) labels.set('form3', [vars.map((v) => 'd' + v).join(' ∧ ')])
  const program: FieldProgram = { chart: chart[1], vars, nodes: [], checks: [] }
  const fields = new Map<string, Node>()
  if (lines.length > 128) throw Error('Use at most 128 field statements.')
  for (const { text, line } of lines) {
    try {
      const trial = text.match(/^(stokes|surface)\s+(\w+)\s+(\w+)\s*\((.*)\)$/)
      if (trial) {
        const [, method, alpha, beta, body] = trial,
          a = fields.get(alpha),
          b = fields.get(beta)
        if (
          program.film ||
          program.integral ||
          n !== 3 ||
          a?.kind !== 'form1' ||
          b?.kind !== 'form2' ||
          b.op !== 'd' ||
          b.input !== alpha
        )
          throw Error(
            'Use one Stokes comparison with a one-form and its exterior derivative in three dimensions.',
          )
        if (method === 'surface') {
          const spec = surfaceSpec(body)
          const probe = surfaceProbe(spec, vars, data.get(a)!.values, data.get(b)!.values)
          probe(0, 0)
          program.film = { spec, alpha, beta, ...integrateSurface(spec, probe) }
          continue
        }
        const region = patch(body)
        program.integral = {
          alpha,
          beta,
          patch: region,
          ...integrate(data.get(a)!.values, data.get(b)!.values, region),
        }
        continue
      }
      const check = text.match(/^assert\s+(\w+)\s*=\s*(\w+)$/)
      if (check) {
        const [, left, right] = check,
          a = fields.get(left),
          b = fields.get(right)
        if (!a || (right !== 'zero' && (!b || a.kind !== b.kind)))
          throw Error('Compare fields of the same type or use zero.')
        const pass = data
          .get(a)!
          .values.every((v, i) => isZero(b ? minus(v, data.get(b)!.values[i]) : v))
        program.checks.push({ left, right, pass })
        continue
      }
      const stmt = text.match(/^([a-zA-Z]\w*)\s*=\s*([a-zA-Z]\w*)\s*\((.*)\)$/)
      if (!stmt) throw Error('Expected a named field or assertion.')
      const [, name, op, body] = stmt,
        args = body.split(',').map((x) => x.trim())
      if (fields.has(name) || vars.includes(name) || name === 'zero')
        throw Error('Name already used or reserved · ' + name)
      let kind = op,
        entry: Data,
        input: string | undefined
      if (labels.has(op)) {
        if (args.length !== labels.get(op)!.length)
          throw Error(op + ' needs ' + labels.get(op)!.length + ' components.')
        entry = { values: args.map((s) => parsePoly(s, vars)) }
      } else if (['wedge', 'star', 'flat', 'sharp'].includes(op)) {
        if (args.length !== (op === 'wedge' ? 2 : 1)) throw Error('Wrong number of form arguments.')
        const [a, b] = args.map((key) => {
          const f = fields.get(key)
          if (!f) throw Error('Use a previously defined field.')
          return { kind: f.kind, values: data.get(f)!.values }
        })
        const form = exterior(op, vars, a, b)
        kind = form.kind
        entry = { values: form.values }
        input = args.join(', ')
      } else {
        const parent = fields.get(args[0])
        if (!parent || args.length !== (op === 'partial' ? 2 : 1))
          throw Error('Use an earlier field name and supply an axis only for partial.')
        input = parent.name
        const original = data.get(parent)!.values
        const [output, plan] = derivative(
          op,
          parent.kind,
          n,
          vars.indexOf(args[1]),
          original.length,
        )
        kind = output
        const zero = parsePoly('0', vars)
        const values = plan.map((row) =>
          row.reduce(
            (sum, t) =>
              (t.sign === 1 ? plus : minus)(
                sum,
                t.second === undefined
                  ? partial(original[t.component], t.axis)
                  : partial(partial(original[t.component], t.axis), t.second),
              ),
            zero,
          ),
        )
        entry = { values, input: original, plan }
      }
      const node = {
        name,
        op,
        kind,
        input,
        line,
        labels: labels.get(kind)!,
        components: entry.values.map((v) => formatPoly(v, vars)),
      }
      program.nodes.push(node)
      fields.set(name, node)
      data.set(node, entry)
    } catch (e) {
      throw Error('Line ' + line + ' · ' + (e as Error).message)
    }
  }
  if (!fields.size) throw Error('Define at least one field.')
  return program
}

// Use the same index plan on centered samples of the parent, independently of polynomial differentiation.
export function sampleField(program: FieldProgram, name: string, point: number[], h: number) {
  const node = program.nodes.find((v) => v.name === name)
  const entry = node && data.get(node)
  if (!entry) throw Error('Unknown field. Recompile from source before sampling.')
  if (
    point.length !== program.vars.length ||
    !point.every(Number.isFinite) ||
    !(h > 0 && Number.isFinite(h))
  )
    throw Error('Use finite chart coordinates and a positive finite step.')
  const values = entry.values.map((p) => at(p, point))
  const slopes = entry.plan?.map((row) =>
    row.reduce((sum, { component, axis, sign, second }) => {
      const high = point.slice(),
        low = point.slice()
      high[axis] += h
      low[axis] -= h
      if (high[axis] === point[axis] || low[axis] === point[axis])
        throw Error('Step too small for this point.')
      const p = entry.input![component]
      if (second !== undefined) {
        if (second === axis)
          return sum + (sign * (at(p, high) - 2 * at(p, point) + at(p, low))) / (h * h)
        const corner = (q: number[], step: number) => {
          const r = q.slice()
          r[second] += step
          if (r[second] === q[second]) throw Error('Step too small for this point.')
          return at(p, r)
        }
        return (
          sum +
          (sign * (corner(high, h) - corner(high, -h) - corner(low, h) + corner(low, -h))) /
            (4 * h * h)
        )
      }
      return sum + (sign * (at(p, high) - at(p, low))) / (2 * h)
    }, 0),
  )
  const errors = slopes?.map((v, i) => Math.abs(v - values[i]))
  if (![...values, ...(slopes ?? []), ...(errors ?? [])].every(Number.isFinite))
    throw Error('Nonfinite sample.')
  return { values, slopes, errors }
}
export function fieldReport(source: string) {
  return { format: 'tensorscript/fields/1', source, ...compileFields(source) }
}
export function fieldSource(report: { source?: unknown; format?: unknown }) {
  if (typeof report?.source !== 'string' || report.format !== 'tensorscript/fields/1')
    throw Error('Expected a field report.')
  // Rebuild rather than trusting component formulas or assertion results from disk.
  return fieldReport(report.source).source
}

export function patchSampler(program: FieldProgram) {
  const test = program.integral
  if (!test) throw Error('Add a Stokes comparison.')
  const values = (name: string) => data.get(program.nodes.find((n) => n.name === name)!)!.values
  const a = values(test.alpha),
    b = values(test.beta)
  return (p: Point) => pulled(a, b, test.patch.bend, p)
}

export function filmSampler(program: FieldProgram) {
  if (!program.film) throw Error('Add a surface comparison.')
  const { spec, alpha, beta } = program.film
  const values = (name: string) => data.get(program.nodes.find((n) => n.name === name)!)!.values
  return surfaceProbe(spec, program.vars, values(alpha), values(beta))
}
