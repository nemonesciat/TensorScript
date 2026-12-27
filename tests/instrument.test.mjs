import test from 'node:test'
import assert from 'node:assert/strict'
import { compareInstruments, symmetryGates } from '../src/instrument.ts'
const sample = {
  quantity: 'symmetric',
  values: [1, 1, 0, 0, 1, 0, 0, 0, 1],
  gates: symmetryGates(),
}
const stop = { cell: 1, zero: 'stop', nonzero: 'stop' }
test('pairwise symmetry stops on the first mismatch and attains both optima', () => {
  const [r, f, m, w] = compareInstruments(sample).reports
  assert.deepEqual([r.answer, r.sample, r.mean, r.worst, r.unresolved], ['false', 2, 3.5, 6, 0])
  assert.deepEqual(r.visits, [512, 256, 256, 256, 128, 128, 128, 64, 64])
  assert.equal(f.mean, 6)
  assert.equal(m.mean, r.mean)
  assert.equal(w.worst, r.worst)
  assert.equal(compareInstruments({ ...sample, values: Array(9).fill(1) }).reports[0].sample, 6)
})
test('a successful sample cannot certify an unresolved branch', () => {
  const [r] = compareInstruments({ ...sample, gates: [{ ...stop, nonzero: 'auto' }] }).reports
  assert.equal(r.unresolved, 256)
  assert.equal(r.answer, 'false')
  const [a, b] = r.witness
  assert.equal(a.values[1], 0)
  assert.equal(b.values[1], 0)
  assert.notEqual(a.answer, b.answer)
})
test('reuse cached values, enforce forward edges and charge for irrelevant gates', () => {
  const gates = [
    { ...stop, zero: 1, nonzero: 1 },
    { ...stop, zero: 'auto', nonzero: 'auto' },
  ]
  const [r, f, m, w] = compareInstruments({
    ...sample,
    quantity: 'trace',
    gates,
    costs: [2, 5, 1, 1, 3, 1, 1, 1, 4],
  }).reports
  assert.deepEqual([r.trace[1].price, r.mean, f.worst, m.mean, w.worst], [0, 14, 9, 9, 9])
  for (const g of [
    [],
    [null],
    [{ ...stop, cell: 9 }],
    [{ ...stop, zero: 1 }],
    [{ ...stop, nonzero: 0 }],
    [{ ...stop, nonzero: 'yes' }],
  ])
    assert.throws(() => compareInstruments({ ...sample, gates: g }))
})
test('weighted exact policies replay on all five families', () => {
  for (const quantity of ['determinant', 'area2', 'trace', 'symmetric', 'norm2']) {
    const [r, f, m, w] = compareInstruments({
      ...sample,
      quantity,
      levels: [1, 1, -3, 0.25, 1, 1, 2, 3, 1],
      costs: [1, 9, 3, 7, 2, 5, 10, 6, 4],
      gates: [{ cell: 0, zero: 'auto', nonzero: 'auto' }],
    }).reports
    for (const plan of [r, f, m, w]) {
      assert.equal(plan.unresolved, 0)
      assert.equal(plan.answer, f.answer)
      assert.ok(plan.mean >= m.mean && plan.worst >= w.worst)
    }
  }
})
