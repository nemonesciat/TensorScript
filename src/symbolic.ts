import { readProgram, type Program } from './core.ts'
import { fail } from './language/types.ts'

export type Term = { sign: number; word: string[]; path: string[] }
export type Derivation = {
  action: 'expand' | 'simplify' | 'prove'
  left: string
  right: string
  line: number
  terms: Term[]
  pairs: [number, number][]
  normal: { word: string[]; coefficient: number }[]
}

export const symbolic = (p: Program) => p.nodes.some((n) => n.op === 'symbol')

// Each product is a path in composition order. Never commute its factors.
// Pair original term indices so a replay can inspect both derivation paths.
function collect(terms: Term[]) {
  const buckets = new Map<string, number[]>()
  const pairs: [number, number][] = []
  terms.forEach((term, index) => {
    const key = JSON.stringify(term.word)
    const pending = buckets.get(key) ?? []
    if (pending.length && terms[pending[0]].sign !== term.sign) pairs.push([pending.pop()!, index])
    else pending.push(index)
    buckets.set(key, pending)
  })
  const normal = [...buckets]
    .filter(([, v]) => v.length)
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([, v]) => ({ word: terms[v[0]].word, coefficient: terms[v[0]].sign * v.length }))
  return { pairs, normal }
}

export function derive(input: Program): Derivation[] {
  const p = readProgram(input)
  if (p.nodes.some((n) => n.swaps || (n.op === 'symbol' && n.kind !== 'map')))
    fail(0, 'Use algebra for tensor symbols and assumptions.')
  if (!symbolic(p)) fail(0, 'Declare a symbolic map first.')
  const values = new Map<string, Term[]>()
  let budget = 32768
  for (const n of p.nodes) {
    const [a, b] = n.args.map((key) => values.get(key)!)
    let terms: Term[] = []
    function emit(sign: number, word: string[], path: string[]) {
      if (
        terms.length >= 512 ||
        word.length > 64 ||
        path.length > 160 ||
        (budget -= word.length + path.length + 1) < 0
      )
        fail(n.line, 'Symbolic expansion limit reached. Split the expression.')
      terms.push({ sign, word, path: [n.name, ...path] })
    }
    switch (n.op) {
      case 'symbol':
        emit(1, [n.name], [])
        break
      case 'copy':
      case 'add':
      case 'sub':
        for (const t of a) emit(t.sign, t.word, t.path)
        if (b) for (const t of b) emit(n.op === 'sub' ? -t.sign : t.sign, t.word, t.path)
        break
      case 'compose':
        for (const x of a)
          for (const y of b) emit(x.sign * y.sign, [...x.word, ...y.word], [...x.path, ...y.path])
        break
      case 'matrix':
        if (n.generator?.kind !== 'identity')
          fail(n.line, 'Use symbol or identity instead of a matrix literal in a formal derivation.')
        emit(1, [], [])
        break
      default:
        fail(
          n.line,
          'Unsupported symbolic operation ' + n.op + '. Use add, sub, compose or identity.',
        )
    }
    values.set(n.name, terms)
  }
  const last = p.nodes.at(-1)!
  const requests = p.checks.length
    ? p.checks
    : [{ left: last.name, right: last.name, line: last.line, action: 'simplify' as const }]
  return requests.map((q) => {
    const action = q.action ?? 'prove'
    const lhs = values.get(q.left)!
    const rhs = action === 'prove' ? (values.get(q.right) ?? []) : []
    const terms = lhs.concat(rhs.map((t) => ({ ...t, sign: -t.sign })))
    return { action, left: q.left, right: q.right, line: q.line, terms, ...collect(terms) }
  })
}

export function normalText(d: Derivation) {
  return (
    d.normal
      .map(
        ({ coefficient: k, word }, i) =>
          (k < 0 ? '− ' : i ? '+ ' : '') +
          (Math.abs(k) === 1 ? '' : Math.abs(k) + ' · ') +
          (word.join(' ∘ ') || '𝟙'),
      )
      .join(' ') || '0'
  )
}
