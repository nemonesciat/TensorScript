import test from 'node:test'
import assert from 'node:assert/strict'
import { Library, grammar, table, prove, search, specialize } from '../src/rewrite.ts'
const law = { source: '(x+y)+(x-y)', target: '2*x' }
test('accept a smaller residue function and reject unsound proposals', () => {
  const library = new Library()
  assert.equal(library.add(law).saving, 2)
  assert.deepEqual(library.add({ ...law, target: 'x+y' }).witness, {
    x: 0,
    y: 1,
    expected: 0,
    actual: 1,
  })
  assert.equal(library.apply('((x+y)+(x-y))-y').output, '(2*x)-y')
  assert.equal(library.apply('(y+x)+(x-y)').hits, 0)
  assert.throws(() => library.add({ ...law, target: 'x/2' }))
  assert.throws(() => table('x+y+x'))
  assert.throws(() => table('x'.repeat(257)))
})
test('shared variables and negative residues', () => {
  const derived = specialize(law, 'x-y', 'x*y')
  assert.deepEqual(table(derived.target), table(derived.source))
  assert.equal(table('x-y')[1], 3)
  assert.throws(() => specialize({ ...law, target: 'x' }, '1', '2'))
})
test('finite expressibility and barrier check', () => {
  assert.equal(new Set(grammar).size, 108)
  assert.equal(search('(x+1)*(x-1)').exact.length, 0)
  const { states } = search(law.source)
  for (const s of states) {
    const reachable = new Set([s])
    for (const a of reachable)
      for (const b of states)
        if (
          b.errors <= s.errors &&
          Array.from(a.text).filter((v, i) => b.text[i] !== v).length === 1
        )
          reachable.add(b)
    assert.equal(
      s.barrier === 0,
      [...reachable].some((x) => x.errors === 0),
    )
  }
})
