import { diagramLaw } from '../src/diagram.ts'
import { polynomialLean } from '../src/proofs/polynomial-lean.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseDiagram, source, compareDiagrams, replayDiagram } from '../src/diagram.ts'
const p = 'space V = 3\nsymbol A,B : [V V*]\nR = '
const ab = p + 'A[^i,_j] B[^j,_k] -> ^i,_k'
const ba = p + 'B[^i,_j] A[^j,_k] -> ^i,_k'
test('typed diagram round trip and independent permutation replay', () => {
  const other = p + 'B[^m,_y] A[^x,_m] -> ^x,_y'
  assert.deepEqual(parseDiagram(source(parseDiagram(ab))), parseDiagram(ab))
  assert.deepEqual(compareDiagrams(ab, other), { status: 'equivalent', permutation: [1, 0] })
  assert.ok(replayDiagram(ab, other, [1, 0]))
  assert.match(polynomialLean(diagramLaw(ab, other)), /by grind/)
  assert.throws(() => diagramLaw(ab, ba))
  for (const pi of [[0, 1], [1, 1], []]) assert.ok(!replayDiagram(ab, other, pi))
  assert.ok(!replayDiagram(ab, ba, [1, 0]))
})
test('repeated tensors, cyclic trace and disconnected loops', () => {
  const a = p + 'A[^i,_j] A[^j,_k] B[^k,_i] -> Int'
  const b = p + 'A[^k,_i] B[^i,_j] A[^j,_k] -> Int'
  assert.equal(compareDiagrams(a, b).status, 'equivalent')
  assert.equal(compareDiagrams(a, p + 'A[^i,_i] A[^j,_j] B[^k,_k] -> Int').status, 'different')
})
test('recompute the separating coordinate directly and defer dimension one', () => {
  const w = compareDiagrams(ab, ba)
  assert.equal(w.status, 'different')
  const { A, B } = w.values,
    [i, j] = w.coordinate
  const mult = (a, b) => String([0, 1, 2].reduce((r, k) => r + a[3 * i + k] * b[3 * k + j], 0))
  assert.equal(w.left, mult(A, B))
  assert.equal(w.right, mult(B, A))
  assert.notEqual(w.left, w.right)
  assert.equal(compareDiagrams(ab.replace('3', '1'), ba.replace('3', '1')).status, 'unknown')
})
test('boundary, space and hypothesis safeguards', () => {
  assert.equal(compareDiagrams(ab, ab.replace('^i,_k', '_k,^i')).status, 'incompatible')
  assert.throws(() => parseDiagram(ab.replace('^j', '_j')))
  assert.throws(() => parseDiagram(ab + '\nprove R = R'))
  assert.throws(() =>
    parseDiagram(
      'space U = 3\nspace V = 3\nsymbol A : [V U*]\nsymbol B : [V V*]\nR = ' + ab.split('R = ')[1],
    ),
  )
  const t = 'space V = 2\nsymbol T : [V V V*]\nR = T[^i,^j,_k] -> ^i,^j,_k'
  assert.equal(compareDiagrams(t, t.replace('-> ^i,^j', '-> ^j,^i')).status, 'different')
})
