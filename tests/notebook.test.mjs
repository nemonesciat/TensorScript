import assert from 'node:assert/strict'
import test from 'node:test'
import { execFileSync } from 'node:child_process'
import { compareMetrics, metricCsv, newNotebook, readNotebook } from '../src/notebook.ts'
import { liveExamples } from '../src/fields/live.ts'
test('notebook CLI and default trials match the workshop, including the control', () => {
  const result = JSON.parse(
    execFileSync(process.execPath, ['src/cli.mjs', 'compare', 'examples/metric-notebook.json'], {
      maxBuffer: 2000000,
    }),
  )
  assert.deepEqual(result.notebook, newNotebook())
  assert.deepEqual(result.runs, compareMetrics(newNotebook().trial))
  assert.equal(result.runs[2].source, liveExamples.liveLoop)
  assert.equal(metricCsv(result.runs).trim().split('\n').length, 101)
  for (const r of result.runs)
    for (const f of r.frames) {
      assert.ok(f.residual < 1e-12)
      const q = Math.hypot(...f.state) ** 2
      assert.ok(Math.abs(f.det - (1 + (r.gain * q) / (1 + q))) < 1e-12)
    }
  const lag = compareMetrics({ ...newNotebook().trial, lag: true })
  assert.equal(lag[2].source, liveExamples.liveLag)
  assert.notEqual(lag[2].frames[1].det, result.runs[2].frames[1].det)
})
test('notes preserve independent trials and malformed inputs fail', () => {
  const b = newNotebook()
  b.notes.push({ text: 'Compare', trial: b.trial })
  const copy = readNotebook(b)
  copy.trial.gains[0] = 0.5
  assert.equal(copy.notes[0].trial.gains[0], 0)
  for (const bad of [
    { gains: [0, 0] },
    { gains: [-1, 4] },
    { tick: 25 },
    { seed: [1, 2] },
    { base: 3 },
    { lag: 1 },
  ])
    assert.throws(() => readNotebook({ ...b, trial: { ...b.trial, ...bad } }))
  assert.throws(() => readNotebook({ ...b, notes: [{ text: 'a', trial: {} }] }))
})
