import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dissectionSource } from '../src/dissection.ts'
import { compile, evaluate } from '../src/core.ts'
test('an internal slot uses consecutive fibers at the correct stride', () => {
  const source = dissectionSource(
    [2, 3, 2],
    Array.from({ length: 12 }, (_, i) => i - 5),
    2,
    [1, 2, -1],
  )
  assert.equal(source, readFileSync('examples/dissect.tsr', 'utf8').replaceAll('\r\n', '\n'))
  const result = evaluate(compile(source))
  assert.deepEqual(result.checks, [true, true, true, true])
  assert.equal(String(result.values.Along[0]), '-10')
  assert.equal(String(result.values.Along[2]), '-20')
  assert.equal(String(result.values.Along[4]), '10')
  assert.ok(
    !evaluate(compile(source.replace('matrix(1,2,-1', 'matrix(2,2,-1'))).checks.every(Boolean),
  )
})
test('slot export handles boundary slots and rejects unsupported snapshots', () => {
  for (const slot of [1, 8]) dissectionSource(Array(8).fill(2), Array(256).fill(1), slot, [2, 3])
  for (const [slot, u] of [
    [0, [1, 0]],
    [1, [0, 0]],
    [1, [1]],
    [2, [0.1, 2]],
  ])
    assert.throws(() => dissectionSource([2, 2], [1, 2, 3, 4], slot, u))
  assert.throws(() => dissectionSource([2, 2], [1.1, 2, 3, 4], 1, [1, 1]))
})
