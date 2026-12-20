import test from 'node:test'
import assert from 'node:assert/strict'
import { compile, evaluate, print, readProgram, explain } from '../src/core.ts'
import { emitLean } from '../src/lean.ts'
import { readFileSync } from 'node:fs'

const sample = readFileSync('examples/ricci.tsr', 'utf8')
test('contract a mixed order four tensor in every supported dimension', () => {
  for (let d = 1; d <= 8; d++) {
    const entries = Array.from({ length: d * d }, (_, i) => +(i % (d + 1) === 0))
    const src = sample.replace('V = 2', 'V = ' + d).replaceAll('1,0,0,1', entries.join(','))
    const p = compile(src),
      r = evaluate(p)
    assert.deepEqual(
      r.values.Ric,
      entries.map((x) => String((d - 1) * x)),
    )
    assert.equal(explain(p, 'Ric', 0).terms.length, d)
    assert.equal(r.checks[0], d === 2)
    assert.deepEqual(compile(print(p)), p)
  }
})
test('multi-factor contraction, permutation and function template', () => {
  const p = compile(`space X = 2
def bilinear(G : [X* X*], x : X, y : X) : Int
 return G[_i,_j] x[^i] y[^j] -> Int
end
A : [X* X*] = tensor(1,2,3,4)
B = A[_i,_j] -> _j,_i
x : X = vector(2,1)
y : X = vector(1,-1)
z = bilinear(B,x,y)`)
  const r = evaluate(p)
  assert.deepEqual(r.values.B, ['1', '3', '2', '4'])
  assert.deepEqual(r.values.z, ['-6'])
  assert.deepEqual(
    explain(p, 'z', 0).terms.map((t) => t.value),
    ['2', '-6', '2', '-4'],
  )
  assert.match(emitLean(p), /n1_1 \* n2_0 \* n3_1/)
  const copy = structuredClone(p)
  copy.nodes[1].wire.order.reverse()
  assert.throws(() => readProgram(copy))
})
test('slot order is limited by resources rather than rank three or four', () => {
  const labels = Array.from({ length: 12 }, (_, i) => '_i' + i)
  const p = compile(
    'space X = 1\nA : [' +
      labels.map(() => 'X*').join(' ') +
      '] = tensor(-3)\nB = A[' +
      labels.join(',') +
      '] -> ' +
      labels.reverse().join(','),
  )
  assert.deepEqual(evaluate(p).values.B, ['-3'])
})
test('reject wrong space, sign, multiplicity, missing outputs and oversized plans', () => {
  const prefix = 'space V = 2\nspace W = 2\nx : V = vector(1,2)\na : W* = covector(1,2)\n'
  for (const expr of [
    'x[^i] a[_i] -> Int',
    'x[^i] x[^i] -> Int',
    'x[_i] -> _i',
    'x[^i] -> Int',
    'x[^i] -> ^i,^i',
    'x[^i] a[_j] -> ^i,^j',
    Array.from({ length: 16 }, (_, i) => 'x[^i' + i + ']').join(' ') +
      ' -> ' +
      Array.from({ length: 16 }, (_, i) => '^i' + i).join(','),
  ])
    assert.throws(() => compile(prefix + 'bad = ' + expr))
})
