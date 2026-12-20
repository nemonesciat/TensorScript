import test from 'node:test'
import assert from 'node:assert/strict'
import { compareRoutes } from '../src/dissection.ts'
const a = { slot: 1, direction: [1, 0], part: 'along' }
const b = { ...a, direction: [1, 1] }
const c = { ...b, slot: 2, part: 'across' }
const compare = (x, y) => compareRoutes([2, 2], [1, 0, 0, 1], x, y)
test('different slots commute and shared slots can disagree', () => {
  assert.ok(compare([a, c], [c, a]).equal)
  const r = compare([a, b], [b, a])
  assert.equal(r.equal, false)
  assert.equal(r.index, 1)
  assert.equal(r.numerator, '-2')
  assert.equal(r.denominator, '4')
})
test('routes with unequal denominators and identity routes', () => {
  assert.ok(compare([b], [b, b]).equal)
  assert.equal(compare([], [a]).index, 3)
  assert.throws(() => compare([], []))
  assert.throws(() => compare(Array(17).fill(b), []))
  assert.throws(() => compare([{ ...b, part: 'unknown' }], []))
})
