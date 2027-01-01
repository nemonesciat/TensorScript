import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chainPlacement } from '../src/chain-placement.ts'
const x = JSON.parse(readFileSync(new URL('../examples/chain.json', import.meta.url)))
test('one upload with CPU prefix and GPU suffix', () => {
  const r = chainPlacement(x)
  assert.deepEqual(
    r.cuts.map((c) => c.ns),
    [14000, 43000, 65000],
  )
  assert.deepEqual(
    r.cuts.map((c) => c.bytes),
    [16384, 1024, 8192],
  )
  assert.deepEqual(r.price, [1])
  assert.deepEqual(r.predicted, [0])
  assert.deepEqual(r.frontier, [0, 1])
  assert.deepEqual(chainPlacement({ ...x, limitBytes: 1024 }).predicted, [1])
  assert.equal(chainPlacement({ ...x, limitBytes: 1023 }).status, 'infeasible')
})
test('identical prices preserve ties and missing calibration stays unknown', () => {
  const r = chainPlacement({ widths: [9, 9], columns: 1 })
  assert.deepEqual(r.frontier, [0, 1])
  assert.deepEqual(r.predicted, [])
  assert.deepEqual(r.price, [0, 1])
})
test('bad shapes, units and latencies fail', () => {
  for (const patch of [
    { widths: [] },
    { columns: 0 },
    { bytesPerEntry: 1.5 },
    { limitBytes: -1 },
    { timing: null },
    { timing: { ...x.timing, cpu: [2] } },
    { timing: { ...x.timing, gpu: [-1, 0] } },
  ])
    assert.throws(() => chainPlacement({ ...x, ...patch }))
})
