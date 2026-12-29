// Pointwise F5 contexts. S squares the current value, A adds x, M multiplies by y.
export type Pair = { input: number[]; target: number[] }
function check(t: number[]) {
  if (
    !Array.isArray(t) ||
    t.length !== 25 ||
    !Array.from(t).every((v) => Number.isInteger(v) && v >= 0 && v < 5)
  )
    throw Error('expected 25 residues in x-major order')
}
function valid(w: string) {
  if (typeof w !== 'string' || !/^[SAM]{1,2}$/.test(w)) throw Error('unknown context')
}
export function applyWord(w: string, t: number[]) {
  valid(w)
  check(t)
  return t.map((z, i) => {
    for (const c of w) z = (c === 'S' ? z * z : c === 'A' ? z + Math.floor(i / 5) : z * (i % 5)) % 5
    return z
  })
}
export function signature(w: string) {
  return Array.from({ length: 5 }, (_, z) => applyWord(w, Array(25).fill(z)).join('')).join('')
}
export function synthesize() {
  const seen = new Set<string>(),
    words: string[] = []
  for (const prefix of ['', 'S', 'A', 'M'])
    for (const last of 'SAM') {
      const w = prefix + last,
        key = signature(w)
      if (!seen.has(key)) {
        seen.add(key)
        words.push(w)
      }
    }
  return words
}
function hits(w: string, p: Pair) {
  check(p.target)
  return applyWord(w, p.input).every((v, i) => v === p.target[i])
}
export function solve(bank: string[], p: Pair) {
  check(p.input)
  check(p.target)
  if (bank.length > 3) throw Error('three slots')
  let spent = 0
  for (const w of bank) {
    spent += w.length
    if (hits(w, p)) return { word: w, spent }
  }
  return { word: null, spent }
}
// Optimize capped time to first hit with three slots and deadline six.
export function evolve(pairs: Pair[], pool = synthesize(), greedy = false) {
  if (pool.length > 12) throw Error('pool too large')
  pool.forEach(valid)
  const covers = pool.map((w) => pairs.map((p) => hits(w, p)))
  const memo = new Map<number, { bank: string[]; loss: number }>()
  function visit(mask: number, remaining: number, slots: number): { bank: string[]; loss: number } {
    const saved = memo.get(mask)
    if (saved) return saved
    const open = pairs.map((_, i) => !covers.some((column, j) => mask & (1 << j) && column[i]))
    const n = open.filter(Boolean).length
    let best = { bank: [] as string[], loss: n * remaining }
    if (slots && n) {
      let options = pool
        .map((w, j) => ({ w, j, rate: covers[j].filter((v, i) => v && open[i]).length / w.length }))
        .filter((o) => o.rate > 0)
      if (greedy) options = options.sort((a, b) => b.rate - a.rate).slice(0, 1)
      for (const { w, j } of options) {
        const rest = visit(mask | (1 << j), remaining - w.length, slots - 1)
        const loss = n * w.length + rest.loss
        if (loss < best.loss) best = { bank: [w, ...rest.bank], loss }
      }
    }
    memo.set(mask, best)
    return best
  }
  const plan = visit(0, 6, 3)
  return {
    ...plan,
    states: memo.size,
    calibration: pairs.length * pool.reduce((a, w) => a + w.length, 0),
  }
}
// Retain a standalone TensorScript witness. Every integer lift equals target + 5*q.
export function certificate(w: string, p: Pair) {
  if (!hits(w, p)) throw Error('invalid witness')
  const programs: string[] = []
  let lines: string[] = []
  p.input.forEach((z, i) => {
    if (i % 3 === 0) lines = ['domain Int', 'five = scalar(5)']
    let name = 'v' + i
    lines.push(
      name + ' = scalar(' + z + ')',
      'x' + i + ' = scalar(' + Math.floor(i / 5) + ')',
      'y' + i + ' = scalar(' + (i % 5) + ')',
    )
    for (const c of w) {
      const term =
        c === 'S'
          ? 'mul(' + name + ',' + name + ')'
          : c === 'A'
            ? 'add(' + name + ',x' + i + ')'
            : 'mul(' + name + ',y' + i + ')'
      name += c
      lines.push(name + ' = ' + term)
      z = c === 'S' ? z * z : c === 'A' ? z + Math.floor(i / 5) : z * (i % 5)
    }
    lines.push(
      'r' + i + ' = scalar(' + p.target[i] + ')',
      'q' + i + ' = scalar(' + (z - p.target[i]) / 5 + ')',
      'd' + i + ' = mul(five,q' + i + ')',
      'b' + i + ' = add(r' + i + ',d' + i + ')',
      'assert ' + name + ' = b' + i,
    )
    if (i % 3 === 2 || i === 24) programs.push(lines.join('\n') + '\n')
  })
  return programs
}
