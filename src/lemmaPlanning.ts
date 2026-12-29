import { scores } from './recursiveVocabulary.ts'
import { finiteEvidence } from './proofs/finite.ts'

export type Matrix = [number, number, number, number]
export type Hint = (x: number, target: number, back: boolean) => number
// Chronological actions on column vectors. A word LR denotes R after L.
export function matrix(w: string): Matrix {
  if (!/^[LR]{1,6}$/.test(w)) throw Error('one through six shears')
  let a = 1,
    b = 0,
    c = 0,
    d = 1
  for (const t of w)
    if (t === 'L') {
      a += c
      b += d
    } else {
      c += a
      d += b
    }
  return [a, b, c, d]
}
function state(i: number) {
  if (!Number.isInteger(i) || i < 1 || i > 120) throw Error('expected nonzero pair')
  return [Math.floor(i / 11), i % 11]
}
export function move(i: number, M: Matrix, back = false) {
  const [x, y] = state(i),
    [a, b, c, d] = M
  const u = back ? d * x - b * y : a * x + b * y,
    v = back ? a * y - c * x : c * x + d * y
  return 11 * (((u % 11) + 11) % 11) + (((v % 11) + 11) % 11)
}
export function replay(x: number, words: string[], goal: number) {
  state(x)
  state(goal)
  for (const w of words)
    for (const t of w) {
      let a = Math.floor(x / 11),
        b = x % 11
      if (t === 'L') a = (a + b) % 11
      else if (t === 'R') b = (a + b) % 11
      else throw Error('invalid step')
      x = a * 11 + b
    }
  return x === goal
}
export function verifyLemma(w: string) {
  const lines = ['space V = 2', 'L : V -> V = matrix(1,1,0,1)', 'R : V -> V = matrix(1,0,1,1)']
  let v = w[0]
  for (let i = 1; i < w.length; i++) {
    lines.push('v' + i + ' = compose(' + w[i] + ',' + v + ')')
    v = 'v' + i
  }
  lines.push('goal : V -> V = matrix(' + matrix(w) + ')', 'assert ' + v + ' = goal')
  const src = lines.join('\n') + '\n'
  if (!finiteEvidence(src).passed) throw Error('matrix mismatch')
  return src
}
export function prove(
  start: number,
  goal: number,
  cap: number,
  lemma: string | string[] = '',
  both = true,
  hint?: Hint,
) {
  state(start)
  state(goal)
  if (!Number.isInteger(cap) || cap < 0) throw Error('invalid cap')
  const extra = typeof lemma === 'string' ? (lemma ? [lemma] : []) : lemma
  const ops = [...extra, 'L', 'R'].map((w) => ({ w, M: matrix(w) }))
  const paths = [new Map<number, string[]>([[start, []]]), new Map<number, string[]>([[goal, []]])]
  const q = [[start], [goal]]
  let cost = 0,
    lookups = 0
  if (start === goal) return { cost, lookups, proof: [] as string[] }
  for (let turn = 0; cost < cap; turn++) {
    const side = both ? turn % 2 : 0,
      back = side === 1,
      queue = q[side]
    if (!queue.length) break
    let best = 0,
      score = -Infinity
    if (hint)
      for (let j = 0; j < queue.length; j++) {
        if (paths[side].get(queue[j])!.length !== paths[side].get(queue[0])!.length) break
        const v = hint(queue[j], back ? start : goal, back)
        lookups++
        if (v > score) {
          score = v
          best = j
        }
      }
    const u = queue.splice(best, 1)[0]
    for (const { w, M } of ops) {
      if (cost === cap) break
      const v = move(u, M, back)
      cost++
      if (paths[side].has(v)) continue
      const parent = paths[side].get(u)!
      paths[side].set(v, back ? [w, ...parent] : [...parent, w])
      if (paths[1 - side].has(v)) {
        const proof = [...paths[0].get(v)!, ...paths[1].get(v)!]
        if (!replay(start, proof, goal)) throw Error('invalid witness')
        return { cost, lookups, proof }
      }
      queue.push(v)
    }
  }
  return { cost, lookups, proof: null }
}
// One stored theorem. Counting non-overlapping occurrences is optimal for equal length intervals.
export function mine(proofs: string[]) {
  if (!proofs.length || proofs.length > 8 || proofs.some((w) => !/^[LR]{1,32}$/.test(w)))
    throw Error('one to eight nonempty proofs')
  const candidates = new Set<string>()
  for (const p of proofs)
    for (let n = 2; n <= 6; n++)
      for (let i = 0; i + n <= p.length; i++) candidates.add(p.slice(i, i + n))
  const pool = [...candidates]
  const counts = pool.map((w) => proofs.map((p) => p.split(w).length - 1))
  const totals = scores(counts)
  const best = (f: (i: number) => number) => pool.reduce((a, _, i) => (f(i) > f(a) ? i : a), 0)
  const price = (i: number) => (pool[i].length - 1) * (totals[i] - 1)
  const id = best(price)
  return {
    winner: pool.length && price(id) > 0 ? pool[id] : '',
    frequency: pool[best((i) => totals[i])] ?? '',
    cells: pool.length * proofs.length,
    net: pool.length ? price(id) : 0,
  }
}
// Nearest observed displacement in a frozen feature space, evaluated from its Gram matrix.
export function guidance(
  K: number[][],
  anchors: number[],
  mode: 'similarity' | 'transition' | 'subgoal',
): Hint {
  const dot = (i: number, j: number) => K[i - 1][j - 1]
  if (mode === 'similarity') return (x, g) => dot(x, g)
  // Only these four directed transitions per anchor are supplied to memory.
  const memory = anchors.map((a) =>
    [false, true].map((reverse) => ['L', 'R'].map((w) => move(a, matrix(w), reverse))),
  )
  const nearest = Array.from({ length: 121 }, (_, x) =>
    !x ? 0 : anchors.reduce((j, a, i) => (dot(x, a) > dot(x, anchors[j]) ? i : j), 0),
  )
  return (x, g, back) => {
    const [u, v, dir] = mode === 'transition' ? [x, g, +back] : [g, x, +!back]
    const j = nearest[u],
      a = anchors[j]
    return Math.max(
      ...memory[j][dir].map(
        (t) =>
          (dot(u, v) + dot(t, v) - dot(a, v)) /
          Math.sqrt(Math.max(1e-9, 3 + 2 * (dot(u, t) - dot(u, a) - dot(t, a)))),
      ),
    )
  }
}
