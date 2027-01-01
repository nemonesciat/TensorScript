import test from 'node:test'
import assert from 'node:assert/strict'
import { permutationSpectrum, spectralInquiry, tensorCycles } from '../src/spectral-inquiry.ts'
import { tensorPrice } from '../src/tensor-price.ts'
import { readFileSync } from 'node:fs'
const read = (name) =>
  JSON.parse(readFileSync(new URL('../examples/' + name + '.json', import.meta.url)))
function parts(n, m = n) {
  if (n === 0) return [[]]
  const a = []
  for (let d = 1; d <= Math.min(m, n); d++) for (const p of parts(n - d, d)) a.push([d, ...p])
  return a
}
test('cycle transport agrees with explicit return maps', () => {
  for (let n = 1; n <= 12; n++)
    for (const c of parts(n)) {
      const p = c
        .flatMap((d) => Array.from({ length: d }, (_, j) => (j === d - 1 ? 1 - d : 1)))
        .map((x, i) => i + x)
      let q = p.map((_, i) => i)
      const s = permutationSpectrum(c)
      for (const t of s.traces) {
        q = q.map((i) => p[i])
        assert.equal(q.filter((x, i) => i === x).length, t)
      }
      assert.deepEqual(s.recovered, [...c].reverse())
    }
  assert.deepEqual(permutationSpectrum([2, 1]).determinantPolynomial, ['1', '-1', '-1', '1'])
  assert.deepEqual(tensorCycles([2, 1], [2]).recovered, [2, 2, 2])
  assert.throws(() => tensorCycles([64], [2]))
})
test('geometric price handles ties, rank one and zero', () => {
  const x = read('hub')
  const r = tensorPrice(x)
  assert.deepEqual(r.optimal, [5])
  assert.deepEqual(
    r.scores.map((s) => s.product),
    ['243', '108', '32'],
  )
  assert.deepEqual(tensorPrice({ sites: [0, 5], terminals: [x.terminals[1]] }).optimal, [0, 5])
  assert.throws(() => tensorPrice({ sites: [0], terminals: [{ site: 0, matrix: [['0']] }] }))
})
test('a new power repairs the obstruction, reduction can restore it', () => {
  const x = read('pulse')
  const r = spectralInquiry(x)
  assert.deepEqual(r.singlePowerRepairs, [4])
  x.powers.push(4)
  x.distances.push(1)
  assert.equal(spectralInquiry(x).status, 'ask')
  assert.equal(spectralInquiry({ ...x, prime: 2, exponent: 3 }).status, 'impossible')
  assert.equal(spectralInquiry({ ...x, prime: 2, exponent: 4 }).status, 'ask')
  assert.throws(() => spectralInquiry({ ...x, prime: 9 }))
  assert.throws(() => spectralInquiry({ ...x, distances: [1, 2, 3, -1] }))
  assert.throws(() => spectralInquiry({ ...x, powers: [1, 2, 3, 3] }))
})
test('one-bit decoders are sound on all remaining candidates', () => {
  const x = { cycles: [[1, 1, 1, 1], [2, 1, 1], [4]], powers: [1, 2], distances: [5, 5] }
  const r = spectralInquiry(x)
  assert.equal(r.oneBit.length, 1)
  assert.equal(r.oneBit[0].power, 1)
  assert.equal(r.oneBit[0].cost, 6)
  assert.equal(r.plan.cost, 11)
  for (const [i, row] of r.rows.entries())
    assert.equal(r.oneBit[0].decoder[row[0]], r.spectra[i].parity)
})
test('eight-point pilot and partial observations', () => {
  const x = { cycles: parts(8), powers: [1, 2, 3, 4, 5, 6, 7, 8], distances: Array(8).fill(0) }
  const s = spectralInquiry(x)
  assert.deepEqual([s.plan.power, s.plan.cost, s.fixedCost], [4, 7, 9])
  const obs = Array(8).fill(null)
  obs[3] = 1
  assert.equal(spectralInquiry({ ...x, observations: obs }).status, 'known')
  obs[3] = 7
  assert.equal(spectralInquiry({ ...x, observations: obs }).status, 'inconsistent')
})
