import { spectralInquiry } from '../../src/spectral-inquiry.ts'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const cases = JSON.parse(readFileSync(new URL('decisions.json', import.meta.url)))
assert.equal(cases.length, 40)
const totals = {
  active: 0,
  guarded: 0,
  guardCost: 0,
  adaptive: 0,
  fixed: 0,
  strict: 0,
  compressed: 0,
  improved: 0,
  blind: 0,
  changed: 0,
  excluded: 0,
  greedy: 0,
  cheapest: 0,
}
const results = { cycles: [0, 0, 0], traces: [0, 0, 0] }
const correctOnly = { cycles: 0, traces: 0 }
const logs = []
for (const r of cases) {
  const { cycles, powers, distances } = r
  const problem = { cycles, powers, distances }
  const s = spectralInquiry(problem)
  const action =
    s.status === 'known'
      ? 'S'
      : s.status === 'impossible'
        ? 'I'
        : 'ABC'[powers.indexOf(s.plan.power)]
  assert.equal(action, r.answer)
  assert.deepEqual(s.costs, r.costs)
  const kind = 'ABCSI'.indexOf(action) < 3 ? 0 : action === 'S' ? 1 : 2
  if (r.pred) {
    const ok = {}
    for (const key of Object.keys(results)) {
      assert.match(r.pred[key], /^[ABCSI]$/)
      ok[key] = r.pred[key] === action
      if (ok[key]) results[key][kind]++
    }
    if (ok.cycles !== ok.traces) correctOnly[ok.cycles ? 'cycles' : 'traces']++
  }
  if (kind) continue
  assert.equal(s.plan.optimal.length, 1)
  const blind = spectralInquiry({ ...problem, distances: [0, 0, 0] })
  const follow = (plan, i) => {
    if (plan.goal !== undefined) {
      assert.equal(plan.goal, s.spectra[i].parity)
      return 0
    }
    const j = powers.indexOf(plan.power)
    return s.costs[j] + follow(plan.branches[s.rows[i][j]], i)
  }
  const charge = (p) => Math.max(...cycles.map((_, i) => follow(p, i)))
  assert.equal(charge(s.plan), s.plan.cost)
  const moves = powers.map((_, j) => {
    let separated = 0
    for (let a = 0; a < cycles.length; a++)
      for (let b = 0; b < a; b++)
        if (s.rows[a][j] !== s.rows[b][j] && s.spectra[a].parity !== s.spectra[b].parity)
          separated++
    return separated / s.costs[j]
  })
  totals.greedy += powers[moves.indexOf(Math.max(...moves))] === s.plan.power
  totals.cheapest += powers[s.costs.indexOf(Math.min(...s.costs))] === s.plan.power
  assert.match(r.guarded, /^[ABC]$/)
  totals.guarded += r.guarded === action
  const first = 'ABC'.indexOf(r.guarded)
  const futures = s.rows.map(
    (row) =>
      spectralInquiry({
        ...problem,
        observations: powers.map((_, j) => (j === first ? row[j] : null)),
      }).plan.cost,
  )
  totals.guardCost += s.costs[first] + Math.max(...futures)
  totals.active++
  totals.strict += s.fixedCost > s.plan.cost
  const compressed = Math.min(s.plan.cost, ...s.oneBit.map((o) => o.cost))
  for (const item of s.oneBit) {
    for (const [i, row] of s.rows.entries())
      assert.equal(item.decoder[row[powers.indexOf(item.power)]], s.spectra[i].parity)
  }
  totals.compressed += compressed
  totals.improved += compressed < s.plan.cost
  totals.adaptive += s.plan.cost
  totals.fixed += s.fixedCost
  totals.blind += charge(blind.plan)
  totals.changed += s.plan.power !== blind.plan.power
  totals.excluded += !blind.plan.optimal.includes(s.plan.power)
  logs.push([r.id, blind.plan.power, s.plan.power, charge(blind.plan), s.plan.cost, s.fixedCost])
}
const n = correctOnly.cycles + correctOnly.traces
let tail = 1,
  bin = 1
for (let k = 1; k <= Math.min(...Object.values(correctOnly)); k++) {
  bin *= (n + 1 - k) / k
  tail += bin
}
console.log({
  totals,
  results,
  correctOnly,
  p: Math.min(1, (2 * tail) / 2 ** n),
  largestSaving: logs.sort((a, b) => b[3] - b[4] - (a[3] - a[4]))[0],
})
