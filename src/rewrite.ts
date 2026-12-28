// A closed language. Expressions denote rank-two tables indexed by x,y in Z/4.
type Expr = string | { op: string; a: Expr; b: Expr }
export type Law = { source: string; target: string }

function parse(s: string): Expr {
  if (typeof s !== 'string' || s.length > 256) throw Error('Expected a short expression')
  let i = 0
  function atom(): Expr {
    const c = s[i++]
    if (c === '(') {
      const e = pair()
      if (s[i++] !== ')') throw Error('Unbalanced expression')
      return e
    }
    if (!c || !/[xy0-9]/.test(c)) throw Error('Invalid operand')
    return c
  }
  function join(a: Expr): Expr {
    const op = s[i++]
    if (!op || !'+-*'.includes(op)) throw Error('Invalid operator')
    return { op, a, b: atom() }
  }
  function pair(): Expr {
    return join(atom())
  }
  const a = atom(),
    e = i === s.length ? a : join(a)
  if (i !== s.length) throw Error('Parenthesize each binary subexpression')
  return e
}
function print(e: Expr): string {
  return typeof e === 'string' ? e : '(' + print(e.a) + e.op + print(e.b) + ')'
}
function value(e: Expr, x: number, y: number): number {
  if (typeof e === 'string') return e === 'x' ? x : e === 'y' ? y : Number(e) % 4
  const a = value(e.a, x, y),
    b = value(e.b, x, y)
  return (e.op === '+' ? a + b : e.op === '-' ? 4 + a - b : a * b) % 4
}
function work(e: Expr): number {
  return typeof e === 'string' ? 0 : 1 + work(e.a) + work(e.b)
}
export function table(s: string) {
  const e = parse(s)
  return Array.from({ length: 16 }, (_, i) => value(e, i >> 2, i % 4))
}
export function prove({ source, target }: Law) {
  const a = table(source),
    b = table(target)
  const bad = a.flatMap((z, i) =>
    z === b[i] ? [] : [{ x: i >> 2, y: i % 4, expected: z, actual: b[i] }],
  )
  return {
    valid: bad.length === 0,
    errors: bad.length,
    witness: bad[0] ?? null,
    saving: work(parse(source)) - work(parse(target)),
  }
}
// Simultaneous substitution. Equal residue functions agree on every pair of
// substituted operands, even when the two operands share a variable.
export function specialize(law: Law, x: string, y: string) {
  if (!prove(law).valid) throw Error('Unverified law')
  const a = parse(x),
    b = parse(y)
  const sub = (e: Expr): Expr =>
    typeof e === 'string' ? (e === 'x' ? a : e === 'y' ? b : e) : { ...e, a: sub(e.a), b: sub(e.b) }
  const render = (s: string) => print(sub(parse(s)))
  const concrete = { source: render(law.source), target: render(law.target) }
  if (Math.max(concrete.source.length, concrete.target.length) > 256)
    throw Error('Expansion too large')
  return concrete
}
export class Library {
  #rules = new Map<string, Expr>()
  add(law: Law) {
    const proof = prove(law)
    if (proof.valid && proof.saving > 0)
      this.#rules.set(print(parse(law.source)), parse(law.target))
    return proof
  }
  apply(input: string) {
    const before = parse(input)
    let hits = 0
    const visit = (e: Expr): Expr => {
      if (typeof e === 'string') return e
      const target = this.#rules.get(print(e))
      if (target !== undefined) {
        hits++
        return target
      }
      return { ...e, a: visit(e.a), b: visit(e.b) }
    }
    const after = visit(before),
      s = print(after)
    return {
      output: typeof after === 'string' ? s : s.slice(1, -1),
      hits,
      saving: work(before) - work(after),
    }
  }
}
export const grammar = Array.from('xy0123').flatMap((a) =>
  Array.from('+-*').flatMap((op) => Array.from('xy0123', (b) => a + op + b)),
)
export function search(source: string) {
  const errors = grammar.map((target) => prove({ source, target }).errors)
  const exact = grammar.filter((_, i) => errors[i] === 0)
  // Least possible peak error on a path of single-character edits to an identity.
  const peak = errors.map((e) => (e === 0 ? 0 : Infinity))
  const adjacent = grammar.map((s) =>
    grammar.flatMap((t, j) => (Array.from(t).filter((c, k) => s[k] !== c).length === 1 ? [j] : [])),
  )
  let changed = true
  while (changed) {
    changed = false
    for (let i = 0; i < grammar.length; i++) {
      const p = Math.max(errors[i], Math.min(...adjacent[i].map((j) => peak[j])))
      if (p < peak[i]) {
        peak[i] = p
        changed = true
      }
    }
  }
  return {
    exact,
    states: grammar.map((text, i) => ({
      text,
      errors: errors[i],
      barrier: exact.length ? peak[i] - errors[i] : null,
    })),
  }
}
