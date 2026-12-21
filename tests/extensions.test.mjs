import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compile, evaluate, readProgram } from '../src/core.ts'
import { algebra } from '../src/algebra.ts'
import { mathIR, readIR } from '../src/ir.ts'
import { conform } from '../src/proofs/conformance.ts'
import { polynomialLean } from '../src/proofs/polynomial-lean.ts'
import { replayFiniteEvidence } from '../src/proofs/finite.ts'
const example = (name) => readFileSync('examples/conformance/' + name + '.tsr', 'utf8')
const inverse = example('inverse'),
  sample = example('inverse-input')
test('integer extension retains slots and rejects fractional input, implicit lifting and edits', () => {
  const report = conform(inverse, sample)
  assert.throws(() => conform(inverse.replace(' from Int', ''), sample), /domain mismatch/)
  assert.throws(() => conform(inverse, sample.replace('domain Int', 'domain Rat')), /fromInt/)
  assert.throws(() => compile('domain Rat\nx : Rat = fromInt(4/2)'), /integer entries/)
  assert.throws(() => conform(inverse, sample.replaceAll('V', 'W')), /matching types/)
  const ir = mathIR(inverse)
  assert.deepEqual(readIR(ir), ir)
  delete ir.nodes[0].extension
  assert.throws(() => readIR(ir), /disagrees/)
  const p = compile(inverse)
  delete p.nodes.find((n) => n.name === 'det').nonzeroLine
  assert.throws(() => readProgram(p), /differs/)
  report.exact.assumptions[0].value = '3'
  assert.throws(() => replayFiniteEvidence(report.exact.source, report.exact), /disagrees/)
})
test('singular matrix, missing premise, contradictory and late assumptions are rejected', () => {
  assert.throws(() => conform(inverse, sample.replace('3,1', '1,1')), /det must be nonzero/)
  const unguarded = inverse.replace('assume nonzero(det)', '')
  assert.throws(() => polynomialLean(unguarded), /assume nonzero/)
  assert.throws(() => algebra(compile(unguarded)), /assume nonzero/)
  const impossible = 'domain Rat\nsymbol x : Rat\nz = sub(x,x)\nassume nonzero(z)\nprove x = x'
  assert.throws(() => algebra(compile(impossible)), /identically zero/)
  assert.throws(() => polynomialLean(impossible), /identically zero/)
  assert.throws(
    () => compile('domain Rat\nsymbol d : Rat\na = div(d,d)\nassume nonzero(d)'),
    /before dividing/,
  )
  assert.throws(() => compile(inverse.replace('nonzero(det)', 'nonzero(A)')), /earlier Rat scalar/)
  assert.throws(
    () => evaluate(compile('domain Rat\nx = scalar(0)\nassume nonzero(x)')),
    /must be nonzero/,
  )
})
test('different denominators, nested divisions and cancelled poles keep their premises', () => {
  const law = `domain Rat
symbol x,y : Rat
assume nonzero(x)
assume nonzero(y)
one = scalar(1)
a = div(one,x)
b = div(one,y)
s = add(a,b)
p = mul(x,y)
assume nonzero(p)
t = div(add(x,y),p)
assume nonzero(a)
u = div(one,a)
r = div(x,x)
prove s = t
prove u = x
prove r = one`
  const input = 'domain Rat\nx = scalar(2/3)\ny = scalar(-4/5)'
  const r = conform(law, input)
  assert.equal(r.assumptions.length, 4)
  assert.ok(r.claims.every((c) => c.closed && c.holds))
  assert.deepEqual(evaluate(compile(r.exact.source)).values.s, ['1/4'])
  assert.throws(() => conform(law, input.replace('2/3', '0')), /x must be nonzero/)
  const wrong = conform(law.replace('prove s = t', 'prove s = a'), input)
  assert.equal(wrong.claims[0].closed, false)
  assert.equal(wrong.claims[0].holds, false)
  assert.ok(wrong.claims[0].residual[0].denominator)
})
test('all small signed matrices agree with the independent determinant and inverse formulas', () => {
  const entries = [-1, 0, 1]
  let singular = 0
  for (const a of entries)
    for (const b of entries)
      for (const c of entries)
        for (const d of entries) {
          const det = a * d - b * c
          const input = sample.replace('3,1,1,1', [a, b, c, d].join(','))
          if (!det) {
            singular++
            assert.throws(() => conform(inverse, input), /det must be nonzero/)
          } else {
            const r = conform(inverse, input)
            const values = evaluate(compile(r.exact.source)).values
            assert.equal(values.det[0], String(det))
            values.inverse.forEach((x, i) => {
              const [n, m = 1] = x.split('/').map(Number)
              assert.ok(n * det === m * [d, -b, -c, a][i])
            })
          }
        }
  assert.equal(singular, 33)
})
