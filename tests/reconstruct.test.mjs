import test from 'node:test'
import assert from 'node:assert/strict'
import { reconstruct } from '../src/reconstruct.ts'
const values = [1, 1, 0, 0, 1, 0, 0, 0, 1]
const run = (quantity, visible = [], options = {}) =>
  reconstruct({ quantity, values, visible, ...options })
test('observation separates a fixed observer from a local certificate', () => {
  const s = run('symmetric', [1], { costs: [1, 1, 1, 4, 1, 1, 1, 1, 1] })
  assert.equal(s.fixed.cost, 9)
  assert.deepEqual(s.additional, { cost: 4, cells: [3] })
  assert.equal(s.candidates, 256)
  assert.equal(s.answer, null)
  assert.notEqual(s.witness[0].answer, s.witness[1].answer)
  for (const w of s.witness) assert.equal(w.values[1], 1)
  assert.equal(run('symmetric', [1, 3]).answer, 'false')
  assert.equal(run('symmetric', [], { values: values.map(() => 0) }).additional.cost, 6)
  assert.deepEqual(run('trace').fixed.cells, [0, 4, 8])
  assert.equal(run('area2').fixed.cost, 6)
  assert.equal(run('determinant').fixed.cost, 9)
  assert.equal(run('norm2').fixed.cost, 9)
  assert.equal(run('determinant', [], { values: values.map(() => 0) }).additional.cost, 3)
})
test('exact coordinates and visible-only decisions', () => {
  const levels = [0.5, 1, 1, 1, -2, 1, 1, 1, 1]
  const opts = { levels, values: levels }
  assert.equal(run('trace', [4, 8], { costs: [8, 1, 1, 1, 1, 1, 1, 1, 1] }).next, 0)
  assert.equal(run('trace', [0, 4, 8], opts).answer, '-1/2')
  assert.equal(run('area2', [0, 1, 2, 3, 4, 5], opts).answer, '53/4')
  assert.equal(run('trace', [], { costs: [9, 1, 1, 1, 2, 1, 1, 1, 1] }).next, 8)
  for (const q of ['trace', 'determinant', 'norm2', 'area2', 'symmetric']) {
    const a = run(q, [0]),
      b = run(q, [0], { values: values.map(() => 1) })
    assert.equal(a.next, b.next)
    assert.deepEqual(a.witness, b.witness)
    let v = [],
      step = run(q)
    while (step.next !== null) {
      assert.ok(!v.includes(step.next))
      v.push(step.next)
      step = run(q, v)
    }
    assert.equal(
      step.answer,
      run(
        q,
        values.map((_, i) => i),
      ).answer,
    )
    assert.equal(step.additional.cost, 0)
  }
})
test('reject malformed families and masks', () => {
  for (const bad of [
    { visible: [2, 2] },
    { visible: [-1] },
    { levels: [1] },
    { values: values.map(() => 2) },
    { costs: values },
    { quantity: 'other' },
  ])
    assert.throws(() => run('trace', [], bad))
})
