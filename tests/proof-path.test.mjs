import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import { searchPath } from '../src/proofs/path-search.ts'
import { replayPath } from '../src/proofs/path-replay.ts'
const example = JSON.parse(fs.readFileSync('examples/commuting.json', 'utf8'))
const proof = searchPath(example)
test('benchmark agrees with stored witness and accepts an alternative shortest path', () => {
  assert.deepEqual(proof, JSON.parse(fs.readFileSync('examples/commuting-witness.json', 'utf8')))
  assert.throws(() => replayPath(proof, { ...example, modulus: 9 }), /expected problem/)
  const { area, height } = replayPath(proof, example)
  assert.deepEqual([height, area], [2, 7])
  const other = searchPath({
    ...example,
    start: example.target,
    target: example.start,
  }).words.reverse()
  assert.notDeepEqual(proof.words, other)
  assert.ok(replayPath({ ...proof, words: other }).verified)
})
test('reject forged rules, costs, endpoints, shortcuts and avoidable detours', () => {
  for (const change of [
    { schema: 'x' },
    { area: 6 },
    { height: 1 },
    { words: proof.words.slice(1) },
    { words: [example.start, example.target], area: 1 },
    { area: 9, words: [example.start, 'AAABBB', ...proof.words] },
    { extra: true },
  ]) {
    assert.throws(() => replayPath({ ...proof, ...change }))
  }
  assert.throws(
    () =>
      replayPath({
        ...proof,
        problem: { start: 'AAB', target: 'ABA', modulus: 5 },
        height: 1,
        area: 3,
        words: ['AAB', 'ABA', 'BAA', 'ABA'],
      }),
    /false minimum/,
  )
  assert.throws(() => searchPath({ ...example, modulus: 1 }))
  assert.throws(() => searchPath({ ...example, start: 'AAAAAA' }))
  assert.throws(() => searchPath({ start: 'A'.repeat(13), target: 'A'.repeat(13), modulus: 5 }))
})
test('replay all 20 × 20 endpoint pairs at each modulus, including identical endpoints', () => {
  const all = Array.from({ length: 64 }, (_, i) =>
    i.toString(2).padStart(6, '0').replaceAll('0', 'A').replaceAll('1', 'B'),
  ).filter((w) => w.split('A').length === 4)
  assert.equal(all.length, 20)
  for (const modulus of [3, 5, 9]) {
    const minima = all.map((start) =>
      all.map((target) => replayPath(searchPath({ start, target, modulus })).height),
    )
    const components = new Set(
      minima
        .map((row) => row.flatMap((cost, i) => (cost === 0 ? [i] : [])).join(','))
        .filter(Boolean),
    )
    if (modulus === 3) assert.equal(components.size, 0)
    if (modulus === 9) assert.equal(components.size, 2)
    if (modulus === 5)
      assert.deepEqual(
        [0, 1, 2].map((b) => minima[all.indexOf(example.start)].filter((v) => v <= b).length),
        [2, 6, 20],
      )
  }
})
