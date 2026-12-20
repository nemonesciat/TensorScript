import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { geometry } from '../src/fields/geometry.ts'
import { step } from '../src/fields/feedback.ts'
const src = readFileSync('examples/dynamic.tsr', 'utf8')
const run = (s) => Object.fromEntries(geometry(s).nodes.map((n) => [n.name, n]))
test('Paper XIV advances independently, metric affects subsequent arrivals', () => {
  const r = run(src),
    f = run(src.replaceAll('0.54', '0'))
  assert.deepEqual(r.g2.evolution.state, step({ t: 0.4, x: 0.6, y: -0.2 }))
  assert.deepEqual(r.g3.evolution.next, f.g3.evolution.next)
  assert.deepEqual(r.hit1.data, f.hit1.data)
  assert.deepEqual(f.T3.data, [1, 0, 0])
  assert.ok(Math.abs(r.T3.data[1]) > 0.001)
  assert.ok(Math.abs(Math.hypot(...r.T3.data) - 1) < 1e-6)
  assert.equal(r.g2.stamps[0][3], r.g1.stamps[0][3] * 0.78)
  assert.ok(r.g1.data[0] > 1)
  assert.notEqual(r.g3.evolution.signal, f.g3.evolution.signal)
})
test('mixed tensors preserve variance and units; no phase response in the control', () => {
  const r = run(
    src
      .replace(
        'vertex3(g0; -0.42,-0.25; vector; 1,0,0)',
        'sheetAt(g0; -0.42,-0.25; 2u 2d; Pa; 1=1,4=-1)',
      )
      .replaceAll('16,', '0,'),
  )
  assert.equal(r.T3.unit, 'Pa')
  assert.deepEqual(
    r.T3.slots.map((s) => s.dual),
    [false, true],
  )
  assert.equal(r.g1.evolution.turn, 0)
})
test('reject resets, invalid response or mismatched arrival', () => {
  for (const bad of [
    src.replace('0.6,-0.2', '2,-0.2'),
    src.replace('16,', '2,'),
    src.replace('0.54', '1'),
    src.replace('hit1,g1', 'T0,g1'),
    src.replace('0.52)', '0.52; 0,0,0)'),
    src.replace('0.52;', '0.52,2;'),
  ])
    assert.throws(() => geometry(bad))
})
