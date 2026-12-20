import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import {
  discover,
  observe,
  rankExample,
  refineScan,
  parameterSource,
  scanCsv,
} from '../src/discovery.ts'
test('CLI locates rank loss and symmetry independently', () => {
  const { scan, samples } = JSON.parse(
    execFileSync(process.execPath, ['src/cli.mjs', 'discover', 'examples/rank-symmetry.json']),
  )
  assert.deepEqual(scan, rankExample)
  assert.deepEqual(
    samples
      .filter((r) => r.events.length)
      .map((r) => [r.x, r.events[0]])
      .slice(0, 3)
      .map(([x, e]) => [+x.toFixed(3), e]),
    [
      [0, 'Rank 3 → 2'],
      [0.025, 'Rank 2 → 3'],
      [1, 'Symmetry gained'],
    ],
  )
  for (const r of samples) assert.ok(Math.abs(r.reading.det - r.x) < 1e-12)
  assert.equal(scanCsv(samples).trim().split('\n').length, 162)
})
test('off-grid sign changes can be refined, invalid gaps break comparisons', () => {
  const s = { ...rankExample, count: 4 }
  const rows = [...discover(s)]
  assert.deepEqual(rows[2].events, ['Determinant sign change'])
  const fine = [...discover(refineScan(s, 2, true))]
  assert.equal(fine[50].reading.rank, 2)
  const gap = [
    ...discover({ ...s, count: 3 }, (_, t, k) => {
      if (k && t === 0) throw Error('gap')
      return { value: [t] }
    }),
  ]
  assert.equal(gap.length, 3)
  const missing = [
    ...discover({ ...s, count: 3, parameter: 't' }, (_, t) => {
      if (t === 0) throw Error('gap')
      return { value: [t] }
    }),
  ]
  assert.equal(missing[1].error, 'gap')
  assert.deepEqual(missing[2].events, [])
  assert.throws(() => [...discover({ ...s, parameter: 'A.1' })])
  assert.throws(() => [...discover({ ...s, count: 502 })])
  assert.equal(
    parameterSource({ ...s, source: 'p = vector(max(1,2),3,4) # keep', parameter: 'p.2' }, 5),
    'p = vector(max(1,2),5,4) # keep',
  )
})
test('rectangular rank, skew symmetry, orthogonality and configurable tolerance', () => {
  const a = { shape: [2, 2], value: [0, -1, 1, 0] }
  assert.equal(observe(a, 1e-10).skew, true)
  assert.equal(observe(a, 1e-10).orthogonal, true)
  assert.equal(observe({ shape: [2, 3], value: [0, 1, 2, 0, 2, 4] }, 1e-10).rank, 1)
  const b = { shape: [2, 2], value: [1, 0, 0, 1e-11] }
  assert.equal(observe(b, 1e-10).rank, 1)
  assert.equal(observe(b, 1e-13).rank, 2)
})
