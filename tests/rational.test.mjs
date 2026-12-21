import test from 'node:test'
import assert from 'node:assert/strict'
import { compile, evaluate, explain, print, readProgram, scalarDomain } from '../src/core.ts'
import { mathIR, readIR } from '../src/ir.ts'
import { conform } from '../src/proofs/conformance.ts'
import { finiteEvidence, replayFiniteEvidence } from '../src/proofs/finite.ts'
import { polynomialLean } from '../src/proofs/polynomial-lean.ts'
import { algebra } from '../src/algebra.ts'
import { emitLean } from '../src/lean.ts'
import { workbench } from '../src/bridge.ts'
const rat = (s) => compile('domain Rat\n' + s)
test('canonical reduction, signs, exact quotients and arbitrary precision', () => {
  const p = rat(`a : Rat = scalar(-2/-6)
b = scalar(6/-8)
c = add(a,b)
q = div(c,b)
z = scalar(-0/8)
large = scalar(999999999999/2)
square = mul(large,large)
whole = div(large,large)`)
  assert.deepEqual(evaluate(p).values, {
    a: ['1/3'],
    b: ['-3/4'],
    c: ['-5/12'],
    q: ['5/9'],
    z: ['0'],
    large: ['999999999999/2'],
    square: ['999999999998000000000001/4'],
    whole: ['1'],
  })
  assert.match(emitLean(p), /theorem nonzero/)
})
test('small signed fractions agree with independent cross multiplication', () => {
  for (let a = -2; a <= 2; a++)
    for (let b = 1; b <= 4; b++)
      for (let c = -2; c <= 2; c++)
        for (let d = 1; d <= 4; d++) {
          const values = evaluate(
            rat(`x = scalar(${a}/${b})
y = scalar(${c}/${d})
s = add(x,y)
p = mul(x,y)`),
          ).values
          for (const [key, n] of [
            ['s', a * d + b * c],
            ['p', a * c],
          ]) {
            const [u, v = 1] = values[key][0].split('/').map(Number)
            assert.ok(u * b * d === n * v && v > 0)
          }
        }
})
test('domain and canonical components survive source, IR, finite evidence and inspection', () => {
  const source = `domain Rat
space V = 2
x : V = vector(1/2,1/3)
f : V* = covector(2/4,3/6)
a = pair(f,x)
b = f[_i] x[^i] -> Rat
assert a = b`
  const p = compile(source)
  assert.equal(print(readProgram(JSON.parse(JSON.stringify(p)))), source)
  assert.equal(scalarDomain(p), 'Rat')
  assert.equal(readIR(mathIR(source)).domain, 'rational')
  assert.throws(() => readIR({ ...mathIR(source), domain: 'integer' }), /disagrees/)
  assert.throws(() => readProgram({ ...p, domain: 'Int' }), /differs/)
  assert.throws(() => workbench(p), /exact evaluator/)
  for (const key of ['a', 'b']) {
    const report = explain(p, key, 0)
    assert.equal(report.value, '5/12')
    assert.deepEqual(
      report.terms.map((t) => t.value),
      ['1/4', '1/6'],
    )
  }
  const r = finiteEvidence(source)
  assert.equal(replayFiniteEvidence(source, r).domain, 'rational')
  assert.throws(() => replayFiniteEvidence(source, { ...r, domain: 'integer' }), /disagrees/)
})
test('enforce domain boundaries before evaluation and proof export', () => {
  const zero = rat('a = scalar(1)\nb = sub(a,a)\nc = div(a,b)')
  for (const run of [evaluate, emitLean]) assert.throws(() => run(zero), /Division by zero/)
  assert.throws(() => rat('a = scalar(1/-0)'), /Zero denominator/)
  assert.throws(() => rat('a = scalar(1.5)'), /integer or n/)
  assert.throws(() => rat('a : Int = scalar(1)'), /Use Rat/)
  assert.throws(() => rat('a = scalar(1)\nb = ord(a,a)'), /domain Int/)
  assert.throws(() => rat('domain Int\na = scalar(1)'), /once/)
  for (const prefix of ['space V = 2', 'domain Int']) {
    assert.throws(() => compile(prefix + '\na = scalar(1/2)'), /integer/)
    assert.throws(() => compile(prefix + '\na = scalar(2)\nb = div(a,a)'), /domain Rat/)
  }
  const law = 'domain Rat\nsymbol x : Rat\ny = div(x,x)\nprove y = x'
  assert.throws(() => algebra(compile(law)), /constant divisor/)
  assert.throws(() => polynomialLean(law), /literal divisor/)
  assert.throws(() => conform(law, 'domain Int\nx = scalar(1)'), /domain mismatch/)
})
test('rational polynomial residuals and signed assumptions retain exact coefficients', () => {
  const law = `domain Rat
space V = 2
symbol S : [V V]
assume symmetric(S,1,2)
symbol x : Rat
a = scalar(1/3)
b = mul(a,x)
prove b = x`
  const sample = 'domain Rat\nspace V = 2\nS : [V V] = tensor(1,2/4,1/2,3)\nx : Rat = scalar(3/5)'
  const r = conform(law, sample)
  assert.equal(r.claims[0].residual[0].text, '-2/3*x')
  assert.equal(r.exact.assertions[0].decisive.left, '1/5')
  assert.throws(() => conform(law, sample.replace('2/4', '2/5')), /violates/)
})
