import test from 'node:test'
import assert from 'node:assert/strict'
import { applyWord, certificate, evolve, signature, solve, synthesize } from '../src/vocabulary.ts'
import { finiteEvidence } from '../src/proofs/finite.ts'
const zero = Array(25).fill(0),
  input = zero.map((_, i) => i % 5)
test('agreeing on zero cannot justify merging two contexts', () => {
  assert.deepEqual(applyWord('S', zero), applyWord('M', zero))
  assert.notEqual(signature('S'), signature('M'))
  assert.equal(new Set(synthesize().map(signature)).size, 12)
  assert.throws(() => applyWord('foo', zero))
  assert.throws(() => applyWord('A', [1]))
})
test('every word replays through TensorScript after retirement', () => {
  for (const w of synthesize()) {
    const p = { input, target: applyWord(w, input) }
    const saved = certificate(w, p)
    assert.deepEqual(evolve([]).bank, [])
    assert.equal(
      saved
        .map((s) => finiteEvidence(s))
        .reduce((n, r) => {
          assert.ok(r.passed)
          return n + r.assertions.length
        }, 0),
      25,
    )
    p.target[0] = (p.target[0] + 1) % 5
    assert.throws(() => certificate(w, p))
  }
})
test('subset optimum equals brute force including ties and collisions', () => {
  const pool = synthesize().slice(0, 7)
  const cases = pool.map((w, i) => {
    const t = i % 2 ? zero : input
    return { input: t, target: applyWord(w, t) }
  })
  const loss = (b) =>
    cases.reduce((s, p) => {
      const r = solve(b, p)
      return s + (r.word ? r.spent : 6)
    }, 0)
  function best(b) {
    return Math.min(
      loss(b),
      ...(b.length === 3 ? [] : pool.filter((w) => !b.includes(w)).map((w) => best([...b, w]))),
    )
  }
  const p = evolve(cases, pool)
  assert.equal(p.loss, best([]))
  assert.equal(loss(p.bank), p.loss)
})
