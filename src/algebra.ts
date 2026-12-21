import {
  scalarDomain,
  exact,
  plus,
  times,
  divide,
  numerator,
  oversized,
  type Exact,
} from './language/scalars.ts'
import { readProgram, literal, coordinates, type Program, type Node } from './core.ts'
import { tensorIR } from './ir.ts'
import { offsets } from './language/wire.ts'
import { factors } from './language/runtime.ts'
import { isMinor, minors } from './language/minors.ts'
import { fail } from './language/types.ts'

export function usesAlgebra(p: Program) {
  return (
    p.nodes.some((n) => n.op === 'symbol') &&
    (scalarDomain(p) === 'Rat' ||
      p.nodes.some((n) => isMinor(n.op) || n.kind !== 'map' || n.wire || n.swaps))
  )
}

// Scalar variables commute only after slots have been assigned.
type Poly = Map<string, Exact>
const constant = (v: Exact): Poly => (v ? new Map([['', v]]) : new Map())
const unit = constant(1n)
function display(p: Poly) {
  return (
    [...p.keys()]
      .sort()
      .map((m, i) => {
        const c = p.get(m)!,
          a = numerator(c) < 0n ? times(-1n, c) : c
        return (
          (numerator(c) < 0n ? (i ? ' − ' : '-') : i ? ' + ' : '') +
          (m && a === 1n ? '' : String(a) + (m ? '*' : '')) +
          m
        )
      })
      .join('') || '0'
  )
}

// Traverse the signed permutation orbit. Opposite signs at the same tuple
// force the whole orbit to vanish over the integers.
function components(n: Node, shape: number[], spend: (cost: number) => void) {
  const cache = new Map<string, Poly>()
  return (index: number) => {
    const start = coordinates(shape, index).map((x) => x + 1),
      id = start.join(',')
    if (cache.has(id)) return cache.get(id)!
    const orbit = new Map([[id, 1]])
    let least = id,
      zero = false
    for (const [key, sign] of orbit) {
      for (const { i, j, sign: s } of n.swaps ?? []) {
        spend(1)
        const v = key.split(',')
        ;[v[i], v[j]] = [v[j], v[i]]
        const next = v.join(',')
        if (next < least) least = next
        if (orbit.has(next)) {
          if (orbit.get(next) !== sign * s) zero = true
        } else orbit.set(next, sign * s)
      }
    }
    for (const [key, sign] of orbit)
      cache.set(
        key,
        zero
          ? constant(0n)
          : new Map([
              [n.name + (least ? '[' + least + ']' : ''), BigInt(sign * orbit.get(least)!)],
            ]),
      )
    return cache.get(id)!
  }
}

export function algebra(program: Program) {
  return algebraAt(program)
}

// Substitute into the collected monomials before any display formatting.
export function algebraAt(
  program: Program,
  variables?: ReadonlyMap<string, Exact>,
  visit?: (name: string, index: number, value: Exact) => void,
) {
  const ir = tensorIR(readProgram(program))
  let line = 0,
    budget = 1500000,
    storage = 4000000
  function spend(n: number) {
    budget -= n
    if (budget < 0)
      fail(line, 'Symbolic work limit exceeded. Reduce dimensions or split the expression.')
  }
  function accumulate(out: Poly, a: Poly, b = unit, sign = 1n) {
    spend(1 + a.size * b.size)
    if (!b.size) return out
    for (const [x, u] of a)
      for (const [y, v] of b) {
        const m = x && y ? (x + '*' + y).split('*').sort().join('*') : x || y
        if (m.length > 1024) fail(line, 'Monomial length limit exceeded.')
        const c = plus(out.get(m) ?? 0n, times(sign, times(u, v)))
        if (c === 0n) out.delete(m)
        else {
          if (oversized(c) || out.size > 20000) fail(line, 'Polynomial size limit exceeded.')
          out.set(m, c)
        }
      }
    return out
  }
  // A quotient retains its domain restrictions even if its numerator vanishes.
  type Value = { num: Poly; den: Poly }
  const lift = (num: Poly): Value => ({ num, den: unit })
  const product = (a: Poly, b: Poly) =>
    a === unit ? b : b === unit ? a : accumulate(new Map(), a, b)
  function multiply(a: Value, b: Value): Value {
    return { num: product(a.num, b.num), den: product(a.den, b.den) }
  }
  function add(a: Value, b: Value, sign = 1n): Value {
    const same = a.den === b.den
    const num = accumulate(new Map(), a.num, same ? unit : b.den)
    accumulate(num, b.num, same ? unit : a.den, sign)
    return { num, den: same ? a.den : product(a.den, b.den) }
  }
  // Fold into a private accumulator without recopying a growing polynomial.
  function append(out: Value, term: Value): Value {
    if (out.den === term.den) {
      accumulate(out.num, term.num)
      return out
    }
    return add(out, term)
  }
  function report(values: Value[]) {
    return values.map(({ num, den }) => {
      for (const p of den === unit ? [num] : [num, den]) {
        storage -= 1 + p.size
        for (const [m, c] of p) storage -= m.length + String(c).length
        if (storage < 0) fail(line, 'Symbolic output limit exceeded.')
      }
      const text = display(num)
      if (den === unit) return { terms: num.size, text }
      return {
        terms: num.size,
        text: '(' + text + ') / (' + display(den) + ')',
        numerator: text,
        denominator: display(den),
      }
    })
  }
  function substitute(poly: Poly) {
    let total: Exact = 0n
    for (const [key, coefficient] of poly) {
      let term = coefficient
      if (key)
        for (const factor of key.split('*')) {
          const value = variables!.get(factor)
          if (value === undefined) fail(line, 'Missing component ' + factor)
          term = times(term, value)
        }
      total = plus(total, term)
    }
    return total
  }
  const memory = new Map<string, Value[]>()
  let rationalFunctions = false
  const nodes = ir.nodes.map((n) => {
    line = n.line
    const {
      op,
      wire,
      matrixShape: [rows, cols],
    } = n
    const inputs = n.inputs.map((a) => memory.get(a.value)!)
    const [a, b] = inputs,
      symbol = components(n, n.shape, spend)
    const values = isMinor(op)
      ? minors<Value>(
          n,
          a,
          ir.nodes.find((v) => v.name === n.args[0])!.matrixShape,
          lift(unit),
          (x) => multiply(lift(constant(-1n)), x),
          multiply,
          add,
        )
      : Array.from({ length: rows * cols }, (_, i) => {
          spend(1)
          if (op === 'symbol') return lift(symbol(i))
          if (literal(op)) return lift(constant(exact(n.inputs[i].value)))
          let out = lift(new Map())
          if (wire) {
            for (const indices of offsets(wire, i)) {
              let term = inputs[0][indices[0]]
              for (let j = 1; j < indices.length && term.num.size; j++)
                term = multiply(term, inputs[j][indices[j]])
              out = append(out, term)
            }
            return out
          }
          if (op === 'ord' || op === 'primePart')
            fail(line, 'Valuations are outside polynomial algebra.')
          if (op === 'div') {
            const { num, den } = b[0]
            const divisor = ir.nodes.find((v) => v.name === n.args[1])!
            if (!num.size) fail(line, 'Division by an identically zero expression.')
            if (num.size === 1 && num.has(''))
              return multiply(a[0], lift(product(den, constant(divide(1n, num.get('')!, line)))))
            if (!divisor.nonzeroLine)
              fail(
                line,
                'Use a nonzero constant divisor or declare assume nonzero(' +
                  divisor.name +
                  ') before division.',
              )
            rationalFunctions = true
            return multiply(a[0], { num: den, den: num })
          }
          if (op === 'copy' || op === 'asRow' || op === 'asColumn') return a[i]
          if (op === 'add' || op === 'sub') return add(a[i], b[i], op === 'sub' ? -1n : 1n)
          if (op === 'trace') {
            for (let j = 0; j < a.length; j += Math.sqrt(a.length) + 1) out = append(out, a[j])
          } else
            for (const [j, k] of factors(i, cols, a.length / rows))
              out = append(out, multiply(a[j], b[k]))
          return out
        })
    if (n.nonzeroLine && !values[0].num.size)
      fail(n.nonzeroLine, 'Contradictory assumption: ' + n.name + ' is identically zero.')
    if (variables && visit)
      values.forEach(({ num, den }, i) => {
        const v = divide(substitute(num), substitute(den), line)
        if (n.nonzeroLine && v === 0n)
          fail(n.nonzeroLine, 'Assumption failed: ' + n.name + ' must be nonzero.')
        visit(n.name, i, v)
      })
    memory.set(n.name, values)
    return { name: n.name, components: report(values) }
  })
  const checks = ir.checks
    .filter((c) => !c.action || c.action === 'prove')
    .map((c) => {
      line = c.line
      if (c.quantifier) fail(line, 'Use an unquantified polynomial equality.')
      const rhs = memory.get(c.right)
      const residual = memory.get(c.left)!.map((v, i) => (rhs ? add(v, rhs[i], -1n) : v))
      return { ...c, closed: residual.every((v) => !v.num.size), residual: report(residual) }
    })
  return {
    domain: rationalFunctions ? 'rational functions' : ir.domain + ' polynomials',
    spaces: ir.spaces,
    extensions: ir.nodes
      .filter((n) => n.extension)
      .map((n) => ({ name: n.name, from: n.extension, to: 'Rat', line: n.line })),
    assumptions: [
      ...ir.nodes.flatMap((n) => (n.swaps ?? []).map((s) => ({ symbol: n.name, ...s }))),
      ...ir.nodes
        .filter((n) => n.nonzeroLine)
        .map((n) => ({ kind: 'nonzero', name: n.name, line: n.nonzeroLine })),
    ],
    nodes,
    checks,
  }
}
