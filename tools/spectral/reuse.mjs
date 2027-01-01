// Follow-up, designed after the Qwen panel. Seed and budgets fixed before scoring.
// 1000 fresh, unstratified panels. Pre-shared ordered trace alphabets.
// Installing a decoder costs one label bit per possible trace times its distance.
import { spectralInquiry } from '../../src/spectral-inquiry.ts'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
let seed = 817203
function rand(n) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return Math.floor((seed * n) / 4294967296)
}
function sample(pool, n) {
  const a = [...pool]
  return Array.from({ length: n }, () => a.splice(rand(a.length), 1)[0])
}
function parts(n, m = n) {
  if (!n) return [[]]
  const out = []
  for (let i = 1; i <= Math.min(n, m); i++) for (const p of parts(n - i, i)) out.push([i, ...p])
  return out
}
const pools = Array.from({ length: 7 }, (_, i) => parts(9 + i))
const key = (cycles) =>
  cycles
    .map((c) => c.join(','))
    .sort()
    .join('|')
const seen = new Set(
  JSON.parse(readFileSync(new URL('decisions.json', import.meta.url))).map((x) => key(x.cycles)),
)
const counts = { known: 0, impossible: 0, ask: 0 }
const reuse = [1, 2, 4, 8, 16].map((t) => ({ t, baseline: 0, chosen: 0, improved: 0 }))
let free = 0
for (let i = 0; i < 1000;) {
  const cycles = sample(pools[rand(7)], 4 + rand(4))
  if (seen.has(key(cycles))) continue
  seen.add(key(cycles))
  i++
  const distances = sample([0, 1, 2, 3, 4, 5, 6], 3),
    powers = sample([1, 2, 3, 4, 5, 6, 7, 8], 3)
  const s = spectralInquiry({ cycles, distances, powers })
  counts[s.status]++
  if (s.status !== 'ask') continue
  for (const b of s.oneBit) {
    const j = powers.indexOf(b.power)
    for (const [a, row] of s.rows.entries()) assert.equal(b.decoder[row[j]], s.spectra[a].parity)
  }
  free += Math.min(s.plan.cost, ...s.oneBit.map((b) => b.cost))
  for (const r of reuse) {
    const base = s.plan.cost * r.t
    const best = Math.min(
      base,
      ...s.oneBit.map(
        (b) => b.cost * r.t + distances[powers.indexOf(b.power)] * Object.keys(b.decoder).length,
      ),
    )
    r.baseline += base
    r.chosen += best
    r.improved += best < base
  }
}
console.log({ counts, free, reuse })
