import test from 'node:test'
import assert from 'node:assert/strict'
import { componentPlane, tensorViews, readTensorViews, viewPlan } from '../src/fields/views.ts'
test('3D requires a map or vector and a declared frame', () => {
  const p = {
    kind: 'map',
    unit: '1',
    frame: 'euclidean3',
    axes: [
      { label: 'i', size: 3 },
      { label: 'j', size: 3 },
    ],
  }
  assert.equal(viewPlan(p, 9).geometry, null)
  assert.match(viewPlan({ ...p, kind: 'array' }, 9).geometry, /slice/)
  assert.match(viewPlan({ ...p, frame: 'components' }, 9).geometry, /frame/)
  assert.throws(() => viewPlan(p, 8))
  assert.throws(() => viewPlan({ ...p, kind: 'vector' }, 9))
})
test('planes preserve typed slots and one-based indices', () => {
  const slot = { frame: { name: 'W', coordinates: ['u', 'v'], orientation: 1 }, dual: true }
  const t = {
    unit: 'Pa',
    slots: Array(4).fill(slot),
    data: Array.from({ length: 16 }, (_, i) => i),
  }
  const p = tensorViews(t)
  assert.deepEqual(componentPlane(p.shape, t.data, [2, 1]).values, [8, 9, 10, 11])
  assert.throws(() => componentPlane(p.shape, t.data, [0, 1]))
  const raw = JSON.parse(JSON.stringify(p))
  assert.deepEqual(readTensorViews(t, raw), p)
  raw.slots[0].dual = false
  assert.throws(() => readTensorViews(t, raw))
  assert.deepEqual(
    componentPlane(tensorViews({ unit: '1', slots: [], data: [4] }).shape, [4], []).values,
    [4],
  )
})
