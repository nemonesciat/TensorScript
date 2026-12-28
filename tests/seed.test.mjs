import test from 'node:test'
import assert from 'node:assert/strict'
import { compileSeed } from '../src/seed.ts'
import { compile, evaluate } from '../src/core.ts'
const clues = [
  [0, 0, 0],
  [0, 1, 3],
  [1, 1, 0],
  [2, 2, 1],
]
const family = 'latin4'
test('Partial evidence and a coherent rival', () => {
  const a = compileSeed({ family, clues: clues.slice(0, 3) })
  assert.equal(a.survivors, 16)
  const [i, j] = a.next
  assert.notEqual(a.witnesses[0][4 * i + j], a.witnesses[1][4 * i + j])
  const b = compileSeed({
    family,
    clues,
    candidate: [0, 3, 1, 2, 1, 0, 2, 3, 2, 1, 3, 0, 3, 2, 0, 1],
  })
  assert.equal(b.status, 'unique')
  assert.deepEqual(b.audit, { legal: true, agrees: false, conflicts: [[2, 2, 1]] })
  assert.equal(b.verifiedProducts, 128)
  assert.equal(evaluate(compile(b.source)).values.Lhs.length, 256)
  assert.equal(b.panels.distance3.length, 12)
  assert.equal(
    compileSeed({
      family,
      clues: [
        [0, 0, 1],
        [0, 1, 1],
      ],
    }).forced.length,
    0,
  )
})
test('Family assumptions change the minimum. Replay from seed alone.', () => {
  for (const xor of [true, false]) {
    const full = Array.from({ length: 16 }, (_, k) => [
      k >> 2,
      k % 4,
      xor ? (k >> 2) ^ (k % 4) : ((k >> 2) + k) % 4,
    ])
    for (const name of [family, 'group4']) {
      const a = compileSeed({ family: name, clues: full })
      assert.equal(a.seed.clues.length, name === 'group4' ? 2 : xor ? 5 : 4)
      assert.equal(a.associative, true)
      assert.deepEqual(compileSeed({ family: name, clues: a.seed.clues }).table, a.table)
    }
  }
})
test('Reject malformed and unsupported observations', () => {
  for (const x of [
    {
      family,
      clues: [
        [0, 0, 0],
        [0, 0, 1],
      ],
    },
    { family, clues: [[0, 1, 4]] },
    { family, clues, candidate: [] },
    { family, clues, path: 'x' },
    { family: 'latin5', clues },
  ])
    assert.throws(() => compileSeed(x))
})
