import { scalarDomain, exact as parseExact, times, type Exact } from '../language/scalars.ts'
import { compile, coordinates, evaluate, literal, sizesOf, slotsOf, typeName } from '../core.ts'
import { fail, same } from '../language/types.ts'
import { algebraAt } from '../algebra.ts'
import { finiteEvidence } from './finite.ts'

export function polynomialProgram(source: string) {
  const p = compile(source)
  if (
    !p.nodes.some((n) => n.op === 'symbol') ||
    !p.checks.length ||
    p.checks.some((c) => c.quantifier || (c.action && c.action !== 'prove'))
  )
    throw Error('Use symbols and unquantified equality claims only.')
  return p
}

// Bind by typed declarations, never by substituting raw user text into expressions.
export function conform(source: string, sample: string) {
  const p = polynomialProgram(source)
  const input = compile(sample)
  const symbols = p.nodes.filter((n) => n.op === 'symbol')
  const integralSample =
    scalarDomain(input) === 'Int' &&
    scalarDomain(p) === 'Rat' &&
    symbols.every((n) => n.extension === 'Int')
  if (!integralSample && scalarDomain(p) !== scalarDomain(input))
    throw Error('Scalar domain mismatch. Declare the same domain in both files.')
  if (
    input.checks.length ||
    input.nodes.length !== symbols.length ||
    input.nodes.some((n) => !literal(n.op))
  )
    throw Error('Supply exactly one typed literal for each symbol.')
  evaluate(input) // Enforce assumptions carried by the sample itself.
  const rows = source.split(/\r\n?|\n/)
  const variables = new Map<string, Exact>()
  const declarations = new Map<number, string[]>()
  for (const n of symbols) {
    const value = input.nodes.find((v) => v.name === n.name)
    if (!value) fail(n.line, 'Missing binding for ' + n.name)
    if (n.extension && !integralSample && value.extension !== 'Int')
      fail(n.line, 'Bind ' + n.name + ' with fromInt or an Int sample.')
    same(slotsOf(n), slotsOf(value), n.line, n.name)
    const shape = sizesOf(p, n)
    const supplied = sizesOf(input, value)
    if (shape.some((d, i) => d !== supplied[i])) fail(n.line, 'Dimension mismatch for ' + n.name)
    value.args.forEach((v, k) => {
      const tuple = coordinates(shape, k).map((i) => i + 1)
      variables.set(n.name + (tuple.length ? '[' + tuple.join(',') + ']' : ''), parseExact(v))
    })
    for (const swap of n.swaps ?? []) {
      const stride = (i: number) => shape.slice(i + 1).reduce((x, y) => x * y, 1)
      const a = stride(swap.i),
        b = stride(swap.j),
        size = shape[swap.i]
      value.args.forEach((v, k) => {
        const delta = (Math.floor(k / b) % size) - (Math.floor(k / a) % size)
        if (v !== String(times(BigInt(swap.sign), parseExact(value.args[k + delta * (a - b)]))))
          fail(swap.line, n.name + ' violates the declared swap at component ' + (k + 1))
      })
      rows[swap.line - 1] = ''
    }
    const lines = declarations.get(n.line) ?? []
    lines.push(
      n.name +
        ' : ' +
        (n.kind === 'scalar' ? scalarDomain(p) : typeName(slotsOf(n))) +
        (n.extension ? ' = fromInt(' : ' = tensor(') +
        value.args.join(',') +
        ')',
    )
    declarations.set(n.line, lines)
  }
  for (const [line, lines] of declarations) rows[line - 1] = lines.join('\n')
  const used = new Set(source.match(/\w+/g))
  let next = 0
  for (const c of p.checks) {
    // Supply a typed zero without assuming a particular rank.
    let right = c.right,
      prefix = ''
    if (right === 'zero') {
      do {
        right = 'tsZero' + next++
      } while (used.has(right))
      prefix = right + ' = sub(' + c.left + ',' + c.left + ')\n'
    }
    rows[c.line - 1] = prefix + 'assert ' + c.left + ' = ' + right
  }
  const concrete = rows.join('\n')
  const exact = finiteEvidence(concrete)
  const values = evaluate(compile(concrete)).values
  let components = 0
  const symbolic = algebraAt(p, variables, (name, i, v) => {
    if (values[name]?.[i] !== String(v))
      throw Error('Substitution disagrees at ' + name + ' component ' + (i + 1))
    components++
  })
  return {
    format: 'tensorscript/conformance/1',
    source,
    sample,
    components,
    assumptions: symbolic.assumptions,
    extensions: symbolic.extensions,
    exact,
    claims: symbolic.checks.map((c, i) => {
      const holds = exact.assertions[i].passed
      if (c.closed && !holds) throw Error('Closed polynomial failed at line ' + c.line)
      return { line: c.line, closed: c.closed, holds, residual: c.residual }
    }),
  }
}
