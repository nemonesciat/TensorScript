import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { abstractReason } from '../src/abstract.ts'
import { bianchiExamples } from '../src/bianchi.ts'
import { mathIR, readIR } from '../src/ir.ts'

for (const [i, e] of bianchiExamples.entries())
  test(e.title, () => {
    assert.equal(
      readFileSync('examples/bianchi-' + (i + 1) + '.tsr', 'utf8').replaceAll('\r', ''),
      e.source,
    )
    const r = abstractReason(e.source)
    assert.ok(r.closed)
    assert.ok(r.contributions[0].normal.length)
    assert.deepEqual(r.residual, [])
    assert.equal(abstractReason(e.source.replace(e.remove, '')).residual.length, [6, 2, 6, 2][i])
    const ir = mathIR(e.source)
    assert.deepEqual(readIR(ir).nodes, r.graph.nodes)
    ir.rules.pop()
    assert.throws(() => readIR(ir), /disagrees/)
  })
const source =
  'abstract U\nabstract V\nsymbol A : [U V*]\nsymbol B : [V U*]\nX = A[^a,_m] B[^m,_b]\nY = B[^n,_b] A[^a,_n]\nprove X - Y = zero'
test('dummy renaming and commuting scalar entries preserve free labels', () => {
  assert.ok(abstractReason(source).closed)
  assert.throws(() => abstractReason(source.replace('_n', '_o')), /Free indices/)
  assert.throws(() => abstractReason(source.replace('[V U*]', '[U U*]')), /dual/)
  assert.throws(() => abstractReason(source.replace('^m', '_m')), /variance/)
  assert.throws(() => abstractReason(source.replace('X - Y', 'X - Z')), /signed names/)
  assert.equal(abstractReason(source.replace('X - Y', 'X + Y')).residual[0].coefficient, '2')
})
test('cyclic does not mean invariant, signed slots must agree', () => {
  const s =
    'abstract V\nsymbol T : [V V V]\nassume cyclic(T,1,2,3)\nX = T[^a,^b,^c]\nY = T[^b,^c,^a]\nZ = T[^c,^a,^b]\nprove X + Y + Z = zero'
  assert.ok(abstractReason(s).closed)
  assert.ok(!abstractReason(s.replace('X + Y + Z', 'X - Y')).closed)
  assert.throws(() => abstractReason(s.replace('1,2,3', '1,2,2')), /distinct/)
  assert.throws(() => abstractReason(s.replace('[V V V]', '[V V* V]')), /variance/)
})
test('contracted identity has the required coefficient and sign', () => {
  const s = bianchiExamples[3].source
  for (const weight of ['+ 2', '- 1', '- 3'])
    assert.ok(!abstractReason(s.replace('- 2', weight)).closed)
})
test('wide permutation orbit stops explicitly', () => {
  assert.throws(
    () =>
      abstractReason(
        'abstract V\nsymbol T : [V V V V V V]\n' +
          [1, 2, 3, 4, 5].map((i) => 'assume symmetric(T,' + i + ',' + (i + 1) + ')').join('\n') +
          '\nX = T[^a,^b,^c,^d,^e,^f]\nprove X = zero',
      ),
    /Orbit/,
  )
})
