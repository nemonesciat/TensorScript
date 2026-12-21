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
import { fail } from './language/types.ts'

export function usesAlgebra(p: Program) {
  return (
    p.nodes.some((n) => n.op === 'symbol') &&
    (scalarDomain(p) === 'Rat' || p.nodes.some((n) => n.kind !== 'map' || n.wire || n.swaps))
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
  const memory = new Map<string, Poly[]>()
  function report(values: Poly[]) {
    return values.map((p) => {
      storage -= 1 + p.size
      for (const [m, c] of p) storage -= m.length + String(c).length
      if (storage < 0) fail(line, 'Symbolic output limit exceeded.')
      return { terms: p.size, text: display(p) }
    })
  }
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
    const values = Array.from({ length: rows * cols }, (_, i) => {
      spend(1)
      if (op === 'symbol') return symbol(i)
      if (literal(op)) return constant(exact(n.inputs[i].value))
      const out: Poly = new Map()
      if (wire) {
        for (const indices of offsets(wire, i)) {
          let term = inputs[0][indices[0]]
          for (let j = 1; j < indices.length && term.size; j++)
            term = accumulate(new Map(), term, inputs[j][indices[j]])
          accumulate(out, term)
        }
        return out
      }
      if (op === 'ord' || op === 'primePart')
        fail(line, 'Valuations are outside polynomial algebra.')
      if (op === 'div') {
        if (b[0].size !== 1 || !b[0].has(''))
          fail(line, 'Polynomial division needs a nonzero constant divisor.')
        return accumulate(out, a[0], constant(divide(1n, b[0].get('')!, line)))
      }
      if (op === 'copy' || op === 'asRow' || op === 'asColumn') return a[i]
      if (op === 'add' || op === 'sub')
        return accumulate(accumulate(out, a[i]), b[i], unit, op === 'sub' ? -1n : 1n)
      if (op === 'trace') {
        for (let j = 0; j < a.length; j += Math.sqrt(a.length) + 1) accumulate(out, a[j])
      } else for (const [j, k] of factors(i, cols, a.length / rows)) accumulate(out, a[j], b[k])
      return out
    })
    if (variables && visit)
      values.forEach((poly, i) => {
        let total: Exact = 0n
        for (const [key, coefficient] of poly) {
          let term = coefficient
          if (key)
            for (const factor of key.split('*')) {
              const value = variables.get(factor)
              if (value === undefined) fail(line, 'Missing component ' + factor)
              term = times(term, value)
            }
          total = plus(total, term)
        }
        visit(n.name, i, total)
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
      const residual = memory
        .get(c.left)!
        .map((p, i) => (rhs ? accumulate(accumulate(new Map(), p), rhs[i], unit, -1n) : p))
      return { ...c, closed: residual.every((p) => !p.size), residual: report(residual) }
    })
  return {
    domain: ir.domain + ' polynomials',
    spaces: ir.spaces,
    assumptions: ir.nodes.flatMap((n) => (n.swaps ?? []).map((s) => ({ symbol: n.name, ...s }))),
    nodes,
    checks,
  }
}
