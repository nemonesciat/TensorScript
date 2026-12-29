import { test } from 'node:test'
import assert from 'node:assert/strict'
import { localPatch } from '../src/local-patch.ts'
const score = (layers) => localPatch({ mode: 'overlap', layers })
test('parallel observations have one removable offset per layer', () => {
  const a = score([
    [1, 2, 3],
    [9, 9],
  ])
  assert.equal(a.components[0].mean, 2)
  assert.deepEqual(a.components[0].cycle, [2, 0])
  assert.equal(a.components[0].gap, 2)
  assert.ok(Math.abs(a.residual ** 2 - 2) < 1e-12)
  assert.ok(Math.abs(a.raw ** 2 - 176) < 1e-12)
  assert.equal(
    a.residual,
    score([
      [-4, -3, -2],
      [8, 8],
    ]).residual,
  )
  assert.equal(score([[1], [2, 2, 2]]).residual, 0)
})
test('cycle energy equals the pair difference sum divided by width', () => {
  for (let n = 1; n < 34; n++) {
    const x = Array.from({ length: n }, (_, i) => Math.sin(i * n))
    const pair = x
      .flatMap((a, i) => x.slice(i + 1).map((b) => (a - b) ** 2))
      .reduce((s, t) => s + t, 0)
    assert.ok(Math.abs(score([x]).residual ** 2 - pair / n) < 1e-10)
  }
})
test('malformed overlap data cannot silently score', () => {
  for (const rows of [[], [[]], [[null]], [[1, '1']], [[Infinity]], [[1e308, -1e308]]])
    assert.throws(() => score(rows))
})
