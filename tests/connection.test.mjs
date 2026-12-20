import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { connectionExamples } from '../src/connection-examples.ts'
import { bianchiExamples } from '../src/bianchi.ts'
import { abstractReason } from '../src/abstract.ts'
import { abstractLean } from '../src/abstract-lean.ts'
import { mathIR, readIR } from '../src/ir.ts'

for (const [i, e] of connectionExamples.entries())
  test(e.title, () => {
    const { source } = e
    assert.equal(
      source,
      readFileSync('examples/connection-' + (i + 1) + '.tsr', 'utf8').replaceAll('\r', ''),
    )
    const r = abstractReason(source)
    assert.equal(r.closed, true)
    assert.equal(r.graph.nodes[0].terms.length, [4, 14, 22, 4][i])
    assert.deepEqual(abstractReason(r.graph.expansion.expanded).contributions, r.contributions)
    const open = source.replace(e.remove, '')
    assert.equal(abstractReason(open).residual.length, [12, 6, 24, 1][i])
    assert.throws(() => abstractLean(open), /open/)
    assert.match(abstractLean(source), /theorem tensorCancellation/)
    const ir = mathIR(source)
    assert.deepEqual(readIR(ir), ir)
    ir.stepsFake = true
    assert.throws(() => readIR(ir), /disagrees/)
  })
test('compare each generated curvature term with independent hand expansions', () => {
  for (const [i, j] of [
    [0, 0],
    [1, 2],
  ]) {
    const generated = abstractReason(connectionExamples[i].source).contributions
    const manual = abstractReason(bianchiExamples[j].source).graph.nodes
    // The original examples order derivative slots first. Connection syntax appends them.
    for (const [k, node] of manual.entries()) {
      const terms = node.terms
        .map(
          ({ sign, factors }) =>
            (sign === 1 ? '+ ' : '- ') +
            factors
              .map(({ name, indices }) => {
                const [a, b, c, d, e] = indices
                const slots =
                  i === 0
                    ? name === 'A'
                      ? [a, c, b]
                      : [a, d, c, b]
                    : name === 'A'
                      ? [a, b, c]
                      : name === 'B'
                        ? [a, b, d, c]
                        : [a, b, e, d, c]
                return { A: 'A', B: 'dA', C: 'ddA' }[name] + '[' + slots.join(',') + ']'
              })
              .join(' '),
        )
        .join(' ')
        .replace(/^\+ /, '')
      const manualTerm = abstractReason(
        (i === 0
          ? 'abstract V\nconnection A : V over V'
          : 'abstract V\nabstract W\nconnection A : W over V') +
          '\nX = ' +
          terms +
          '\nprove X = zero',
      )
      assert.deepEqual(generated[k].input, manualTerm.contributions[0].input)
    }
  }
})
test('connection signs for a mixed tensor and fresh dummy names', () => {
  const s =
    'abstract V\nconnection A : V over V\nsymbol T : [V V*]\nX = covariant(A,_i,T[^m0,_b])\nY = dT[^m0,_b,_i] + A[^m0,_r,_i] T[^r,_b] - A[^r,_b,_i] T[^m0,_r]\nprove X - Y = zero'
  assert.ok(abstractReason(s).closed)
  assert.ok(!abstractReason(s.replace(' - A', ' + A')).closed)
  assert.throws(() => abstractReason(s.replace('^m0', '_m0')), /variance/)
  assert.throws(() => abstractReason(s.replace('symbol T', 'symbol dT : V\nsymbol T')), /reserved/)
})
test('reject missing tangent connection and incompatible assumptions', () => {
  const s = connectionExamples[1].source
  assert.throws(() => abstractReason(s.replace('exterior', 'covariant')), /every slot/)
  assert.throws(() => abstractReason(s.replace('commuting', 'torsionFree')), /tangent/)
  assert.throws(() => abstractReason(s.replace('curvature(A', 'curvature(Z')), /Unknown/)
})
