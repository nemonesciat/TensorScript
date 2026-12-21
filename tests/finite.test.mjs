import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { finiteEvidence, replayFiniteEvidence } from '../src/proofs/finite.ts'

const swap = readFileSync('examples/logic.swap.tsr', 'utf8').trim()
const both = swap + '\nassert forall _i,_j : T[_i,_j] = S[_i,_j]'

test('the same transpose has a witness and a counterexample', () => {
  const report = finiteEvidence(both)
  const [a, b] = report.assertions
  assert.equal(report.passed, false)
  assert.equal(a.conclusion, 'witness')
  assert.deepEqual(a.decisive, { coordinates: [1, 1], left: '1', right: '1' })
  assert.equal(b.conclusion, 'counterexample')
  assert.deepEqual(b.decisive, { coordinates: [1, 2], left: '2', right: '3' })
  assert.equal(b.examined, 2)
  assert.deepEqual(
    replayFiniteEvidence(both.replaceAll('\n', '\r\n'), JSON.parse(JSON.stringify(report))),
    report,
  )
  for (const mutate of [
    (r) => (r.passed = true),
    (r) => r.assertions.pop(),
    (r) => (r.assertions[1].slots[0].variance = 'upper'),
    (r) => r.assertions[1].decisive.coordinates.reverse(),
    (r) => (r.assertions[0].quantifier = 'forall'),
  ]) {
    const copy = structuredClone(report)
    mutate(copy)
    assert.throws(() => replayFiniteEvidence(both, copy), /disagrees/)
  }
  assert.throws(() => replayFiniteEvidence(both + '\n# edited', report), /disagrees/)
})

test('all pairs of binary two by two arrays agree with enumeration in reversed output order', () => {
  for (let x = 0; x < 16; x++)
    for (let y = 0; y < 16; y++) {
      const bits = (n) => n.toString(2).padStart(4, '0').split('')
      const a = bits(x),
        b = bits(y)
      const src = `space U = 2
space V = 2
A : U -> V = matrix(${a})
B : U -> V = matrix(${b})
assert forall _j,^i : A[^i,_j] = B[^i,_j]
assert exists _j,^i : A[^i,_j] = B[^i,_j]`
      for (const check of finiteEvidence(src).assertions) {
        const exists = check.quantifier === 'exists'
        const pairs = [
          [1, 1],
          [1, 2],
          [2, 1],
          [2, 2],
        ]
        const at = ([j, i]) => 2 * (i - 1) + j - 1
        const hit = pairs.find((p) => (a[at(p)] === b[at(p)]) === exists)
        assert.deepEqual(
          check.slots.map((s) => s.space),
          ['U', 'V'],
        )
        assert.equal(check.passed, exists === Boolean(hit))
        assert.deepEqual(check.decisive?.coordinates, hit)
        if (!hit) {
          assert.equal(check.examined, 4)
          assert.equal(check.conclusion, exists ? 'none-equal' : 'all-equal')
        }
      }
    }
})

test('scalars have no axes, and no assertion is never a successful check', () => {
  const src = 'space V = 1\nx : Int = scalar(2)\ny : Int = scalar(3)'
  assert.throws(() => finiteEvidence(src), /assertion/)
  const [check] = finiteEvidence(src + '\nassert x = y').assertions
  assert.deepEqual(check.decisive, { coordinates: [], left: '2', right: '3' })
  assert.throws(
    () =>
      finiteEvidence(
        'space V = 2\nspace W = 2\nx : V = vector(1,2)\ny : W = vector(1,2)\nassert x = y',
      ),
    /matching types/,
  )
})
