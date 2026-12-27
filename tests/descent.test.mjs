import test from 'node:test'
import assert from 'node:assert/strict'
import { descent } from '../src/descent.ts'
import { descentExamples } from '../src/descent-examples.ts'
const [loop, square, frames, partial, blocked] = descentExamples.map((e) => e.source)
test('holonomy fixes precisely the horizontal axis', () => {
  const r = descent(loop)
  assert.equal(r.localSystem, true)
  assert.equal(r.basis.length, 1)
  assert.deepEqual(
    r.steps.map((x) => x.forced),
    [['A', 'B'], ['A', 'B', 'C'], []],
  )
  assert.deepEqual(r.steps[2].detector, ['0', '1', '0', '1', '0', '-1'])
  assert.equal(r.steps[2].pairing, '2')
  assert.deepEqual(descent(loop.replace('seed A = 1,1', 'seed A = 1,0')).steps[2].solution, [
    '1',
    '0',
    '1',
    '0',
    '1',
    '0',
  ])
})
test('tensor square agrees with independent index signs', () => {
  const r = descent(square)
  const expected = [1, 2, 3, 4].map((x, i) => String(x * [1, -1][i % 2] * [1, -1][i >> 1]))
  assert.deepEqual(r.steps[1].solution.slice(4), [...expected, ...expected])
})
test('triple tests commute, invalid functors fail', () => {
  const r = descent(frames)
  assert.deepEqual(r.betti, [1, 0, 0])
  assert.deepEqual(r.steps[2].solution, ['1/2', '1', '3'])
  assert.throws(() => descent(frames.replace('6 |', '7 |')), /disagree from A/)
  assert.deepEqual(descent(frames.replace('seed A = 1/2', 'seed C = 3')).steps[2].solution, [
    '1/2',
    '1',
    '3',
  ])
})
test('a partial observation does not force a unique extension', () => {
  const r = descent(partial)
  assert.equal(r.localSystem, false)
  assert.equal(r.steps[1].freedom.length, 1)
  assert.deepEqual(r.steps[1].forced, ['A'])
  assert.equal(descent(blocked).steps[0].solution, null)
})
test('reject malformed diagrams', () => {
  for (const s of [
    frames.replace('AB', 'BA'),
    frames.replace('patch B', 'patch A'),
    frames.replace('2 |', '1,2 |'),
    frames + '\npatch D = 1',
    frames.replace('1/2', '1/0'),
    frames.replace('ABC', 'ABD'),
  ])
    assert.throws(() => descent(s))
})
