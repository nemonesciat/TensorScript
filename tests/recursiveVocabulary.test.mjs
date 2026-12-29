import test from 'node:test'
import assert from 'node:assert/strict'
import { invent, emit, expand, parse } from '../src/recursiveVocabulary.ts'
import { finiteEvidence } from '../src/proofs/finite.ts'

test('new names can use new names', () => {
  const w = 'LR'.repeat(8)
  const { bank } = invent([w, w])
  assert.deepEqual(
    expand(bank).slice(2),
    [1, 2, 4, 8].map((n) => 'LR'.repeat(n)),
  )
  const result = emit(w, bank)
  assert.equal(result.tokens.length, 1)
  assert.ok(finiteEvidence(result.source).passed)
  assert.equal(
    finiteEvidence(result.source.replace('compose(t0,t1)', 'compose(t1,t0)')).passed,
    false,
  )
})
test('no circular references or malformed words', () => {
  assert.throws(() => expand([{ left: 2, right: 0 }]))
  assert.throws(() => invent(['LRQ']))
  assert.throws(() => invent([]))
  assert.throws(() => parse('L'.repeat(17), []))
})
test('shortest parses vs exhaustive enumeration', () => {
  const bank = invent(['LLRLLRLRLR', 'LLRLLRRLLR']).bank
  const names = expand(bank)
  const brute = (w) =>
    w
      ? 1 + Math.min(...names.filter((u) => w.startsWith(u)).map((u) => brute(w.slice(u.length))))
      : 0
  for (let n = 2; n < 256; n++) {
    const w = n.toString(2).slice(1).replaceAll('0', 'L').replaceAll('1', 'R')
    const { tokens } = parse(w, bank)
    assert.equal(tokens.length, brute(w))
    assert.equal(tokens.map((i) => names[i]).join(''), w)
  }
})
