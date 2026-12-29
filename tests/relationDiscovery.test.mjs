import test from 'node:test'
import assert from 'node:assert/strict'
import { discoverRelations, reduce, replay } from '../src/relationDiscovery.ts'
test('construct independent expressions up to five inputs', () => {
  for (const [s, n, k] of [
    ['AB', 1, 1],
    ['ABC', 2, 2],
    ['ABCD', 6, 9],
    ['ABCDE', 24, 44],
  ]) {
    const d = discoverRelations(s)
    assert.equal(d.sign, -1)
    assert.deepEqual([d.nested, d.dimension, d.terms.length], [n, k, k])
    assert.equal(reduce(d.vectors, d.words.length).rank, k)
  }
  assert.throws(() => discoverRelations('AAB'))
})
test('dependencies are on proposals, including a signed three-term identity', () => {
  const r = discoverRelations('ABC')
  assert.equal(r.dependencies.length, 4)
  for (const c of r.dependencies) {
    const sum = new Map()
    r.words.forEach(([a, b, d], i) => {
      for (const [w, sign] of [
        [a + b + d, 1],
        [b + a + d, -1],
        [d + a + b, -1],
        [d + b + a, 1],
      ])
        sum.set(w, (sum.get(w) ?? 0) + sign * c[i])
    })
    assert.ok([...sum.values()].every((v) => v % 101 === 0))
  }
  assert.ok(r.dependencies.some((c) => c.filter(Boolean).length === 3))
})
test('noncommuting inputs and an independent shift', () => {
  const { terms, sign } = discoverRelations('AB')
  const input = { A: [1, 1, 0, 1], B: [1, 0, 1, 1] }
  assert.deepEqual(replay(terms[0], sign, input).goal, [1, 0, 0, -1])
  input.A = [4, 1, 0, 4]
  assert.deepEqual(replay(terms[0], sign, input).goal, [1, 0, 0, -1])
})
test('a fourth order interaction distinguishes products from nesting', () => {
  const r = discoverRelations('ABCD')
  const inputs = { A: [1, 1, 0, 1], B: [1, 0, 1, 1], C: [1, 1, 0, 1], D: [1, 0, 1, 1] }
  const trace = (a) => a[0] + a[3]
  assert.ok(r.terms.slice(0, 6).every((t) => trace(replay(t, r.sign, inputs).goal) === 0))
  assert.equal(trace(replay(r.terms[6], r.sign, inputs).goal), 2)
})
