import { compile, evaluate } from './core.ts'

export type Rule = { left: number; right: number }
const base = ['L', 'R']
function validate(w: string) {
  if (typeof w !== 'string' || !/^[LR]{1,16}$/.test(w))
    throw Error('expected a nonempty word of at most 16 shears')
}
export function expand(bank: Rule[]) {
  if (bank.length > 4) throw Error('four definitions')
  const names = base.slice()
  for (const { left, right } of bank) {
    if (![left, right].every((i) => Number.isInteger(i) && i >= 0 && i < names.length))
      throw Error('forward reference')
    const w = names[left] + names[right]
    if (names.includes(w)) throw Error('duplicate')
    names.push(w)
  }
  return names
}
// Optimal suffix distances serve as witnesses against shorter parses.
export function parse(w: string, bank: Rule[]) {
  validate(w)
  const names = expand(bank),
    d = Array(w.length + 1).fill(0),
    path: number[] = []
  for (let i = w.length - 1; i >= 0; i--) {
    d[i] = Infinity
    names.forEach((u, j) => {
      if (w.startsWith(u, i) && 1 + d[i + u.length] < d[i]) {
        d[i] = 1 + d[i + u.length]
        path[i] = j
      }
    })
  }
  const tokens: number[] = []
  for (let i = 0; i < w.length; i += names[path[i]].length) tokens.push(path[i])
  return { tokens, d }
}
export function scores(rows: number[][]) {
  const sums: number[] = []
  for (let i = 0; i < rows.length; i += 8) {
    const chunk = rows.slice(i, i + 8),
      n = chunk[0].length
    const source = [
      'space U = ' + chunk.length,
      'space V = ' + n,
      'C : V -> U = matrix(' + chunk.flat() + ')',
      'ones : V = vector(' + Array(n).fill(1) + ')',
      'score = apply(C,ones)',
    ].join('\n')
    const out = evaluate(compile(source)).values.score.map(Number)
    sums.push(...out)
  }
  return sums
}
export type GainContext = {
  w: string
  bank: Rule[]
  candidate: Rule
  names: string[]
  plan: ReturnType<typeof parse>
}
export function invent(history: string[], flat = false, measure?: (ctx: GainContext) => number) {
  if (!history.length || history.length > 8) throw Error('use 1 to 8 historical programs')
  history.forEach(validate)
  const bank: Rule[] = [],
    trace: { word: string; gain: number }[] = []
  let cells = 0
  while (bank.length < 4) {
    const names = expand(bank),
      parsed = history.map((w) => parse(w, bank)),
      plans = parsed.map((p) => p.tokens)
    const choices = new Map<string, Rule>()
    for (const plan of plans)
      for (let i = 1; i < plan.length; i++) {
        const left = plan[i - 1],
          right = plan[i],
          w = names[left] + names[right]
        if ((!flat || w.length === 2) && !names.includes(w)) choices.set(w, { left, right })
      }
    const candidates = [...choices.values()]
    const rows = candidates.map((c) =>
      history.map((w, i) =>
        measure
          ? measure({ w, bank, candidate: c, names, plan: parsed[i] })
          : plans[i].length - parse(w, [...bank, c]).tokens.length,
      ),
    )
    cells += history.length * rows.length
    const gains = scores(rows),
      gain = Math.max(0, ...gains)
    if (gain <= 1) break
    const chosen = candidates[gains.indexOf(gain)]
    bank.push(chosen)
    trace.push({ word: expand(bank).at(-1)!, gain })
  }
  return { bank, trace, cells }
}
const prelude = ['space V = 2', 't0 : V -> V = matrix(1,1,0,1)', 't1 : V -> V = matrix(1,0,1,1)']
export function definitions(bank: Rule[]) {
  expand(bank)
  return [
    ...prelude,
    ...bank.map(({ left, right }, i) => 't' + (i + 2) + ' = compose(t' + left + ',t' + right + ')'),
  ]
}
// Independent right multiplication by the two unipotent generators.
export function reference(w: string) {
  validate(w)
  let a = 1,
    b = 0,
    c = 0,
    d = 1
  for (const s of w)
    if (s === 'L') {
      b += a
      d += c
    } else {
      a += b
      c += d
    }
  return [a, b, c, d]
}
export function emit(w: string, bank: Rule[]) {
  const { tokens, d } = parse(w, bank),
    lines = definitions(bank)
  let t = 't' + tokens[0]
  tokens.slice(1).forEach((j, i) => {
    lines.push('u' + i + ' = compose(' + t + ',t' + j + ')')
    t = 'u' + i
  })
  lines.push('goal : V -> V = matrix(' + reference(w) + ')', 'assert ' + t + ' = goal')
  return { source: lines.join('\n') + '\n', tokens, d }
}
