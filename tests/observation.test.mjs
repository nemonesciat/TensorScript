import test from 'node:test'
import assert from 'node:assert/strict'
import { observeTensor, observationLean } from '../src/observation.ts'
import { readFileSync } from 'node:fs'
const x = JSON.parse(readFileSync('examples/area.observation.json'))
test('Gram, minors and declared straight line costs', () => {
  const y = observeTensor(x)
  assert.equal(y.result, '1')
  assert.deepEqual(y.minors, ['4', '0', '0'])
  assert.deepEqual(
    y.costs.map((c) => c.products),
    [11, 9],
  )
  assert.equal(observeTensor({ ...x, rows: [1, 3] }).result, '5/4')
  assert.match(observationLean(x), /sampleMinors/)
})
test('exact stored dyadics and snapshot independence', () => {
  const v = { ...x, shape: [2], values: [0.5, 0.25], rows: [1] }
  const r = observeTensor(v)
  v.values[1] = 4
  assert.equal(r.result, '5/16')
  assert.equal(r.snapshot.values[1], 0.25)
  assert.equal(observeTensor({ ...v, values: [Number.MIN_VALUE, 0] }).result, '1/' + (1n << 2148n))
  assert.equal(observeTensor({ ...v, shape: [], values: [-2] }).result, '4')
})
test('validate observations and sample all row pairs', () => {
  for (const v of [
    { rows: [1, 1] },
    { rows: [0, 3] },
    { shape: [4] },
    { shape: [1], values: [Infinity] },
    { shape: [33], values: Array(33).fill(1) },
  ])
    assert.throws(() => observeTensor({ ...x, ...v }))
  for (let k = 1; k <= 8; k++) {
    const values = Array.from({ length: k * 2 }, (_, i) => i - 4)
    const r = observeTensor({ ...x, shape: [2, k], values })
    assert.equal(
      +r.result,
      r.pairs.reduce(
        (s, [i, j]) => s + (values[i] * values[j + k] - values[j] * values[i + k]) ** 2,
        0,
      ),
    )
  }
})
