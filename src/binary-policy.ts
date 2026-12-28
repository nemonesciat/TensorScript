type Plan = { mean: number; worst: number; meanCell: number; worstCell: number }

export function binaryPolicy(answers: string[], costs: number[]) {
  if (
    costs.length > 9 ||
    answers.length !== 2 ** costs.length ||
    costs.some((c) => !Number.isSafeInteger(c) || c < 1 || c > 1000)
  )
    throw Error('Expected a binary product of at most nine priced observations.')
  const cells = costs.map((_, i) => i),
    cases = answers.map((_, i) => i)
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
    const key = seen * cases.length + bits
    const hit = cache.get(key)
    if (hit) return hit
    const plan: Plan = { mean: Infinity, worst: Infinity, meanCell: -1, worstCell: -1 }
    for (const j of fixed) {
      const bit = 1 << j
      if (seen & bit) continue
      const free = (cases.length - 1) ^ (seen | bit)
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
  return { ids, fixed, cache, solve }
}
