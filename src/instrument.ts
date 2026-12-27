import { observationFamily, type Experiment } from './reconstruct.ts'

export type Target = number | 'stop' | 'auto'
export type Gate = { cell: number; zero: Target; nonzero: Target }
export type Instrument = Omit<Experiment, 'visible'> & { gates: Gate[] }
export function symmetryGates(): Gate[] {
  return [
    [1, 3],
    [2, 6],
    [5, 7],
  ].flatMap(([a, b], j) => {
    const i = j * 3,
      next = i === 6 ? 'stop' : i + 3
    return [
      { cell: a, zero: i + 1, nonzero: i + 2 },
      { cell: b, zero: next, nonzero: 'stop' },
      { cell: b, zero: 'stop', nonzero: next },
    ] as Gate[]
  })
}
const cells = Array.from({ length: 9 }, (_, i) => i)
const cases = Array.from({ length: 512 }, (_, i) => i)
type Plan = { mean: number; worst: number; meanCell: number; worstCell: number }
export function compareInstruments(input: Instrument) {
  const { gates } = input
  if (!Array.isArray(gates) || !gates.length || gates.length > 31)
    throw Error('Use 1 to 31 read gates.')
  for (const [i, g] of gates.entries()) {
    if (
      !g ||
      !cells.includes(g.cell) ||
      ![g.zero, g.nonzero].every(
        (t) =>
          t === 'auto' ||
          t === 'stop' ||
          (typeof t === 'number' && Number.isInteger(t) && t > i && t < gates.length),
      )
    )
      throw Error('Gate ' + i + ' needs a valid cell and forward destinations.')
  }
  const { answers, actual, levels, costs } = observationFamily({ ...input, visible: [] })
  const labels = new Map<string, number>()
  const ids = answers.map((a) => {
    if (!labels.has(a)) labels.set(a, labels.size)
    return labels.get(a)!
  })
  const fixed = cells.filter((j) => cases.some((m) => ids[m] !== ids[m ^ (1 << j)]))
  // A subcube has its own uniform conditional distribution. Only essential
  // coordinates can improve a decision tree with positive read prices.
  const cache = new Map<number, Plan>()
  function solve(seen: number, bits: number): Plan {
    const key = seen * 512 + bits
    const hit = cache.get(key)
    if (hit) return hit
    const plan: Plan = { mean: Infinity, worst: Infinity, meanCell: -1, worstCell: -1 }
    for (const j of fixed) {
      const bit = 1 << j
      if (seen & bit) continue
      const free = 511 ^ (seen | bit)
      let diff = false
      for (let sub = free; ; sub = (sub - 1) & free) {
        if (ids[bits | sub] !== ids[bits | sub | bit]) {
          diff = true
          break
        }
        if (!sub) break
      }
      if (!diff) continue
      const l = solve(seen | bit, bits),
        r = solve(seen | bit, bits | bit)
      const mean = costs[j] + (l.mean + r.mean) / 2,
        worst = costs[j] + Math.max(l.worst, r.worst)
      if (mean < plan.mean) {
        plan.mean = mean
        plan.meanCell = j
      }
      if (worst < plan.worst) {
        plan.worst = worst
        plan.worstCell = j
      }
    }
    if (plan.meanCell === -1) plan.mean = plan.worst = 0
    cache.set(key, plan)
    return plan
  }
  const optimum = solve(0, 0)
  type Step = {
    gate: Target | 'worst' | 'fixed'
    cell: number
    value: number
    price: number
    total: number
  }
  function compare(strategy: 'wired' | 'mean' | 'worst' | 'fixed') {
    let total = 0,
      worst = 0,
      unresolved = 0
    const trace: Step[] = []
    const visits = gates.map(() => 0)
    let witness: null | { values: number[]; answer: string }[] = null
    let answer: string | null = null
    for (const m of cases) {
      let seen = 0,
        spent = 0,
        target: Target = strategy === 'wired' ? 0 : 'auto'
      while (target !== 'stop') {
        const gate: Gate | undefined = typeof target === 'number' ? gates[target] : undefined
        const j: number = gate
          ? gate.cell
          : strategy === 'fixed'
            ? (fixed.find((k) => !(seen & (1 << k))) ?? -1)
            : solve(seen, m & seen)[strategy === 'worst' ? 'worstCell' : 'meanCell']
        if (j < 0) break
        const bit = 1 << j,
          price = seen & bit ? 0 : costs[j]
        spent += price
        seen |= bit
        if (typeof target === 'number') visits[target]++
        if (m === actual)
          trace.push({
            gate: strategy === 'fixed' || strategy === 'worst' ? strategy : target,
            cell: j,
            value: m & bit ? levels[j] : 0,
            price,
            total: spent,
          })
        target = gate ? (m & bit ? gate.nonzero : gate.zero) : 'auto'
      }
      total += spent
      worst = Math.max(spent, worst)
      const ambiguous = solve(seen, m & seen).meanCell !== -1
      if (m === actual && !ambiguous) answer = answers[m]
      if (ambiguous) {
        unresolved++
        if (!witness || m === actual) {
          const other = cases.find((x) => !((m ^ x) & seen) && ids[x] !== ids[m])!
          witness = [m, other].map((k) => ({
            values: levels.map((x, i) => (k & (1 << i) ? x : 0)),
            answer: answers[k],
          }))
        }
      }
    }
    return {
      strategy,
      answer,
      trace,
      sample: trace.at(-1)?.total ?? 0,
      mean: total / 512,
      worst,
      unresolved,
      witness,
      visits,
    }
  }
  const reports = (['wired', 'fixed', 'mean', 'worst'] as const).map(compare)
  if (reports[2].mean !== optimum.mean || reports[3].worst !== optimum.worst)
    throw Error('Policy replay disagrees with the optimum.')
  return { reports, states: cache.size }
}
