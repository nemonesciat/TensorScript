// Coordinates of all multilinear words over F_101. No primitive bracket.
import { finiteEvidence } from './proofs/finite.ts'
const mod = (v: number) => ((v % 101) + 101) % 101
function inverse(v: number) {
  for (let a = 1; a < 101; a++) if (mod(a * v) === 1) return a
  throw Error('zero pivot')
}
export function orders(s: string): string[] {
  if (s.length > 5 || new Set(s).size !== s.length) throw Error('at most five distinct letters')
  return !s ? [''] : [...s].flatMap((x) => orders(s.replace(x, '')).map((t) => x + t))
}
export function reduce(rows: number[][], width: number) {
  if (!Number.isInteger(width) || width < 1 || width > 120) throw Error('width')
  const pivots: number[] = [],
    basis: number[][] = [],
    indices: number[] = []
  rows.forEach((raw, i) => {
    if (raw.length !== width || !raw.every((x) => Number.isSafeInteger(x)))
      throw Error('invalid row')
    const r = raw.map(mod)
    for (let k = 0; k < basis.length; k++) {
      const t = r[pivots[k]]
      if (t) for (let j = 0; j < width; j++) r[j] = mod(r[j] - t * basis[k][j])
    }
    const p = r.findIndex((v) => v !== 0)
    if (p < 0) return
    const a = inverse(r[p])
    for (let j = 0; j < width; j++) r[j] = mod(r[j] * a)
    for (const b of basis) {
      const t = b[p]
      if (t) for (let j = 0; j < width; j++) b[j] = mod(b[j] - t * r[j])
    }
    basis.push(r)
    pivots.push(p)
    indices.push(i)
  })
  const kernel: number[][] = []
  for (let j = 0; j < width; j++)
    if (!pivots.includes(j)) {
      const v = Array(width).fill(0)
      v[j] = 1
      pivots.forEach((p, i) => (v[p] = mod(-basis[i][j])))
      kernel.push(v)
    }
  return { rank: basis.length, indices, kernel }
}
export function deletions(s: string) {
  const words = orders(s)
  return [...s].flatMap((x) =>
    orders(s.replace(x, '')).map((t) => words.map((w) => Number(w.replace(x, '') === t))),
  )
}
export type Term = string | { a: Term; b: Term; join: boolean }
function polynomial(t: Term, sign: number): [string, number][] {
  if (typeof t === 'string') return [[t, 1]]
  const entries: [string, number][] = []
  for (const [u, i] of polynomial(t.a, sign))
    for (const [v, j] of polynomial(t.b, sign)) {
      entries.push([u + v, i * j])
      if (!t.join) entries.push([v + u, i * j * sign])
    }
  return entries
}
function chain(s: string): Term {
  return [...s].slice(1).reduce<Term>((a, b) => ({ a, b, join: false }), s[0])
}
export function discoverRelations(s: string) {
  if (!/^[A-E]{2,5}$/.test(s)) throw Error('use two to five distinct labels A through E')
  const words = orders(s),
    laws = deletions(s)
  const seed = reduce(deletions('AB'), 2).kernel[0]
  const weight = mod(seed[1] * inverse(seed[0]))
  const sign = weight > 50 ? weight - 101 : weight
  const nested = words.map(chain),
    products: Term[] = []
  for (const w of words)
    for (let i = 2; i <= w.length - 2; i++)
      products.push({ a: chain(w.slice(0, i)), b: chain(w.slice(i)), join: true })
  const proposals = [...nested, ...products]
  const vectors = proposals.map((t) => {
    const p = new Map<string, number>()
    for (const [w, c] of polynomial(t, sign)) p.set(w, (p.get(w) ?? 0) + c)
    return words.map((w) => mod(p.get(w) ?? 0))
  })
  const pure = reduce(vectors.slice(0, nested.length), words.length)
  const all = reduce(vectors, words.length),
    space = reduce(laws, words.length)
  for (const i of all.indices)
    for (const r of laws)
      if (mod(r.reduce((sum, x, j) => sum + x * vectors[i][j], 0)))
        throw Error('failed formal deletion')
  return {
    words,
    sign,
    dimension: space.kernel.length,
    nested: pure.rank,
    terms: all.indices.map((i) => proposals[i]),
    vectors: all.indices.map((i) => vectors[i]),
    // Dependencies act on the list of proposals, not on word coordinates.
    dependencies: reduce(
      words.map((_, j) => vectors.slice(0, nested.length).map((v) => v[j])),
      nested.length,
    ).kernel,
  }
}
// Concrete integer check. Serialize a chosen concept and an independently expanded target.
export function replay(t: Term, sign: number, inputs: Record<string, number[]>) {
  const lines = ['space V = 2']
  for (const [k, a] of Object.entries(inputs)) {
    if (
      !/^[A-E]$/.test(k) ||
      a.length !== 4 ||
      !a.every((x) => Number.isInteger(x) && Math.abs(x) <= 5)
    )
      throw Error('expected small two-by-two entries')
    lines.push(k + ' : V -> V = matrix(' + a + ')')
  }
  if (sign !== -1) throw Error('unsupported coefficient')
  function put(expr: string) {
    const k = 'v' + lines.length
    lines.push(k + ' = ' + expr)
    return k
  }
  function build(u: Term): string {
    if (typeof u === 'string') {
      if (!/^[A-E]$/.test(u) || !Object.hasOwn(inputs, u)) throw Error('missing input')
      return u
    }
    const x = build(u.a),
      y = build(u.b),
      z = put('compose(' + x + ',' + y + ')')
    return u.join ? z : put('sub(' + z + ',' + put('compose(' + y + ',' + x + ')') + ')')
  }
  const out = build(t),
    goal = [0, 0, 0, 0]
  for (const [w, c] of polynomial(t, sign)) {
    let q = [1, 0, 0, 1]
    for (const k of w) {
      const [a, b, d, e] = q,
        [x, y, z, h] = inputs[k]
      q = [a * x + b * z, a * y + b * h, d * x + e * z, d * y + e * h]
    }
    q.forEach((v, i) => (goal[i] += c * v))
  }
  lines.push('goal : V -> V = matrix(' + goal + ')', 'assert ' + out + ' = goal')
  const source = lines.join('\n') + '\n'
  if (!finiteEvidence(source).passed) throw Error('TensorScript replay failed')
  return { source, goal }
}
