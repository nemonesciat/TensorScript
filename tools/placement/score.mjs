import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { chainPlacement } from '../../src/chain-placement.ts'
const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8').trim()
const lines = (f) =>
  read(f)
    .split(/\r?\n/)
    .map((s) => JSON.parse(s))
const shapes = JSON.parse(read('shapes.json'))
const answers = lines('answers.jsonl')
const rows = lines('clean.jsonl')
const median = (a) => [...a].sort((a, b) => a - b)[Math.floor(a.length / 2)]
const sum = (xs) => xs.reduce((a, b) => a + b, 0)
const plans = ['A', 'B', 'C']
assert.equal(shapes.length, 12)
assert.equal(rows.length, 192)
assert.equal(answers.length, 24)
const get = (id, task) => {
  const xs = answers.filter((r) => r.id === id && r.task === task)
  assert.equal(xs.length, 1)
  assert.ok(plans.includes(xs[0].answer))
  return plans.indexOf(xs[0].answer)
}
let calibration = 0
const panel = shapes.map(([n, r, m, b], id) => {
  const rowsHere = rows.filter((a) => a.id === id)
  const { us, seconds } = rowsHere.find((a) => a.calibration).calibration
  calibration += seconds
  const ns = (...keys) => keys.map((k) => Math.round(us[k] * 1000))
  const input = {
    widths: [n, r, m],
    columns: b,
    timing: { cpu: ns('cv', 'cu'), gpu: ns('gv', 'gu'), upload: ns('sx', 'sm', 'sy') },
  }
  const report = chainPlacement(input)
  const measurements = plans.map((plan, j) => {
    const blocks = rowsHere.filter((x) => x.plan === plan).sort((a, b) => a.round - b.round)
    assert.deepEqual(
      blocks.map((x) => x.round),
      [0, 1, 2, 3, 4],
    )
    for (const x of blocks)
      assert.ok(x.seconds >= 0.8 && x.calls > 0 && x.mJ > 0 && !x.rxKBs.length)
    const times = blocks.map((x) => (1e6 * x.seconds) / x.calls),
      energies = blocks.map((x) => x.mJ / x.calls)
    return { times, energies, us: median(times), mJ: median(energies), bytes: report.cuts[j].bytes }
  })
  const best = (field) =>
    measurements.findIndex((x) => x[field] === Math.min(...measurements.map((y) => y[field])))
  const picks = {
    A: 0,
    B: 1,
    C: 2,
    price: report.price[0],
    predicted: report.predicted[0],
    qBytes: get(id, 'bytes'),
    qTime: get(id, 'time'),
    oracleTime: best('us'),
    oracleEnergy: best('mJ'),
  }
  return { id, input, report, measurements, picks }
})
const totals = {}
for (const key in panel[0].picks) {
  const xs = panel.map((p) => p.measurements[p.picks[key]])
  const total = (f) => sum(xs.map((x) => x[f]))
  totals[key] = {
    choice: panel.map((x) => plans[x.picks[key]]).join(''),
    us: total('us'),
    mJ: total('mJ'),
    bytes: total('bytes'),
    timeHits: panel.filter((x) => x.picks[key] === x.picks.oracleTime).length,
    byteHits: panel.filter((x) => x.picks[key] === x.picks.price).length,
    energyHits: panel.filter((x) => x.picks[key] === x.picks.oracleEnergy).length,
    rounds: [0, 1, 2, 3, 4].map((i) => ({
      us: sum(xs.map((x) => x.times[i])),
      mJ: sum(xs.map((x) => x.energies[i])),
    })),
  }
}
if (process.argv.includes('--json')) console.log(JSON.stringify({ calibration, totals, panel }))
else {
  console.log('Calibration seconds', calibration)
  console.table(
    Object.fromEntries(Object.entries(totals).map(([key, { rounds, ...r }]) => [key, r])),
  )
  for (const { id, measurements } of panel)
    console.log(
      id,
      measurements.map((x) => [x.us.toFixed(1), x.mJ.toFixed(2)]),
    )
  for (const k of ['A', 'price', 'predicted']) console.log(k, totals[k].rounds)
}
