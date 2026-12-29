import test from 'node:test'
import assert from 'node:assert/strict'
import { lengthOf, proposals, discover, geometry } from '../src/discoveryGeometry.ts'
import { prove } from '../src/lemmaPlanning.ts'
test('exhaustive short dictionary and compositional proposals', () => {
  assert.equal(proposals(['L', 'R'], 3).length, 12)
  assert.ok(proposals(['L', 'R', 'LLR'], 3).includes('LLRRL'))
  assert.equal(lengthOf('LLRR', ['LR', 'LL', 'RR']), 2)
  assert.equal(lengthOf('LLRR', ['LR', 'LL']), 3)
  assert.throws(() => discover([], 'joint'))
})
test('independent word tiling recurrence', () => {
  for (const p of proposals(['L', 'R'], 6)) {
    const dict = ['LR', 'LLR', 'RL', 'RR']
    function brute(w) {
      return !w
        ? 0
        : 1 +
            Math.min(
              ...['L', 'R', ...dict]
                .filter((t) => w.startsWith(t))
                .map((t) => brute(w.slice(t.length))),
            )
    }
    assert.equal(lengthOf(p, dict), brute(p))
  }
})
test('neither rule helps alone, yet together they save one', () => {
  assert.deepEqual(
    [[], ['LL'], ['LLL'], ['LL', 'LLL']].map((lib) => prove(11, 106, 480, lib, false).proof.length),
    [6, 6, 6, 5],
  )
  assert.deepEqual(geometry([]), { sum: 84060, diameter: 10, near: 1440 })
})
test('an invented name opens a longer proposal', () => {
  const r = discover(Array(8).fill('LLRRL'), 'recursive')
  assert.equal(r.recursive, true)
  assert.equal(r.lib[1], 'LLRRL')
})
