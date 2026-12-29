import test from 'node:test'
import assert from 'node:assert/strict'
import { matrix, move, replay, mine, prove, verifyLemma } from '../src/lemmaPlanning.ts'
test('all 124 words, all 120 states, forward and reverse', () => {
  for (let n = 2; n < 128; n++) {
    const w = n.toString(2).slice(1).replaceAll('1', 'R').replaceAll('0', 'L')
    const M = matrix(w)
    verifyLemma(w)
    for (let x = 1; x <= 120; x++) {
      const y = move(x, M)
      assert.ok(replay(x, [w], y))
      assert.equal(move(y, M, true), x)
    }
  }
})
test('amortization excludes overlaps and unused names', () => {
  assert.equal(mine(['LLLLL']).net, 1)
  assert.equal(mine(['L']).winner, '')
  assert.equal(mine(['LR']).winner, '')
  assert.equal(mine(['RRL', 'RRL', 'RRL']).winner, 'RRL')
  assert.throws(() => mine([]))
  assert.throws(() => matrix('LX'))
})
test('bad guidance cannot invent a certificate', () => {
  assert.deepEqual(prove(54, 54, 0).proof, [])
  assert.equal(prove(54, 7, 0).proof, null)
  assert.equal(replay(54, ['RRL'], 8), false)
  for (let i = 1; i <= 120; i++) {
    const r = prove(i, 7, 24, 'RRL', true, (x) => -x)
    assert.ok(r.cost <= 24)
    if (r.proof) assert.ok(replay(i, r.proof, 7))
  }
  assert.deepEqual(prove(54, 7, 1, 'RRL').proof, ['RRL'])
})
