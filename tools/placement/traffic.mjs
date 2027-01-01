import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const load = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url)))
const data = load('rates.json'),
  shapes = load('shapes.json')
assert.equal(data.length, 48)
function record(id, plan) {
  const matches = data.filter((x) => x.id === id && x.plan === plan)
  assert.equal(matches.length, 1)
  const x = matches[0]
  assert.ok(x.rxKBs.length > 0)
  const mean = x.rxKBs.reduce((a, b) => a + b, 0) / x.rxKBs.length
  return { mean, perCall: x.seconds / x.calls }
}
const rows = shapes.map(([n, r, m, b], id) => {
  const widths = [n, r, m]
  const idle = record(id, '-').mean
  return {
    idle,
    price: widths.indexOf(Math.min(...widths)),
    cuts: ['A', 'B', 'C'].map((plan, j) => {
      const { mean, perCall } = record(id, plan)
      return {
        gross: mean * perCall,
        adjusted: (mean - idle) * perCall,
        apiBytes: widths[j] * b * 4,
        rate: mean,
      }
    }),
  }
})
const sum = (key, price) => rows.reduce((a, r) => a + r.cuts[price ? r.price : 0][key], 0)
console.log('Idle KB/s', Math.min(...rows.map((x) => x.idle)), Math.max(...rows.map((x) => x.idle)))
for (const k of ['gross', 'adjusted', 'apiBytes']) console.log(k, sum(k, false), sum(k, true))
console.log('Below idle', rows.flatMap((r) => r.cuts).filter((x) => x.adjusted < 0).length)
console.log(
  'Minimum and maximum samples',
  Math.min(...data.map((r) => r.rxKBs.length)),
  Math.max(...data.map((r) => r.rxKBs.length)),
)
