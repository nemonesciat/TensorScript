import { matrix, move, verifyLemma } from './lemmaPlanning.ts'
import { scores } from './recursiveVocabulary.ts'

// Minimum reference count on a fixed primitive trace.
export function lengthOf(p: string, dict: string[]) {
  const d = [0]
  for (let i = 1; i <= p.length; i++) {
    let best = d[i - 1] + 1
    for (const w of dict) if (p.endsWith(w, i)) best = Math.min(best, 1 + d[i - w.length])
    d.push(best)
  }
  return d[p.length]
}
export function proposals(alphabet: string[], depth: number) {
  const words = new Set<string>()
  function visit(s: string, n: number) {
    if (n > 1) words.add(s)
    if (n < depth) for (const t of alphabet) if (s.length + t.length <= 6) visit(s + t, n + 1)
  }
  visit('', 0)
  return [...words].sort()
}
export function discover(
  history: string[],
  policy: 'plain' | 'single' | 'flat' | 'recursive' | 'wide' | 'joint' | 'retire',
) {
  if (history.length !== 8 || history.some((w) => !/^[LR]{1,32}$/.test(w)))
    throw Error('expected eight shear paths')
  const flat = proposals(['L', 'R'], 3)
  let cells = 0
  const setup = (lib: string[]) =>
    lib.reduce((sum, w, i) => sum + lengthOf(w, lib.slice(0, i)) - 1, 0)
  const choose = (libs: string[][]) => {
    const rows = libs.map((lib) => history.map((p) => p.length - lengthOf(p, lib)))
    cells += 8 * rows.length
    const values = scores(rows).map((n, i) => n - setup(libs[i]))
    const best = values.reduce((j, n, i) => (n > values[j] ? i : j), 0)
    return libs[best]
  }
  const options = [[], ...flat.map((w) => [w])]
  const next = (a: string[], recursive: boolean) => [
    a,
    ...(recursive ? proposals(['L', 'R', ...a], 3) : flat)
      .filter((w) => !a.includes(w))
      .map((w) => [...a, w]),
  ]
  let lib: string[] = []
  if (policy === 'joint') lib = choose([[], ...flat.flatMap((w) => next([w], true))])
  else if (policy !== 'plain') {
    const first = choose(options)
    if (policy === 'single') lib = first
    else if (policy === 'wide')
      lib = choose([
        first,
        ...proposals(['L', 'R'], 6)
          .filter((w) => !first.includes(w))
          .map((w) => [...first, w]),
      ])
    else lib = choose(next(first, policy !== 'flat'))
  }
  for (const w of lib) verifyLemma(w)
  return {
    lib,
    cells,
    setup: setup(lib),
    recursive: lib.length === 2 && lib[1].length > 3 && lengthOf(lib[1], [lib[0]]) <= 3,
  }
}
// Exact directed geometry. Score only after selection.
export function geometry(lib: string[], distances?: number[]) {
  const ops = ['L', 'R', ...lib].map(matrix)
  let sum = 0,
    diameter = 0,
    near = 0
  for (let s = 1; s <= 120; s++) {
    const q = [s],
      d = Array(121).fill(-1)
    d[s] = 0
    for (const u of q)
      for (const M of ops) {
        const v = move(u, M)
        if (d[v] >= 0) continue
        d[v] = d[u] + 1
        q.push(v)
        sum += d[v]
        diameter = Math.max(diameter, d[v])
        near += +(d[v] <= 3)
      }
    if (q.length !== 120) throw Error('disconnected')
    distances?.push(...d.slice(1))
  }
  return { sum, diameter, near }
}
