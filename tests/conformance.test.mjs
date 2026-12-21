import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { compile, evaluate } from '../src/core.ts'
import { conform } from '../src/proofs/conformance.ts'
import { polynomialLean } from '../src/proofs/polynomial-lean.ts'
import { emitLean } from '../src/lean.ts'
const file = (name) => readFileSync('examples/' + name + '.tsr', 'utf8')
const pairs = [
  'duality',
  'jacobi',
  'swap',
  'ricci',
  'rational',
  'inverse',
  'metric-dual',
  'basis',
  'cofactors',
  'linear',
  'kernel',
].map((name) => ({
  name,
  source: file(name === 'swap' ? 'algebra-1' : 'conformance/' + name),
  sample: file('conformance/' + name + '-input'),
}))
const commute =
  'space V = 2\nsymbol A,B : End(V)\nAB = compose(A,B)\nBA = compose(B,A)\nprove AB = BA'
const maps = 'space V = 2\nA : V -> V = matrix(1,2,0,1)\nB : V -> V = matrix(1,0,3,1)'
for (const { name, source, sample } of pairs) {
  test(name + ' compares every intermediate and emits a general typed obligation', () => {
    const r = conform(source, sample)
    assert.ok(r.exact.passed)
    assert.equal(
      r.components,
      {
        duality: 42,
        jacobi: 92,
        swap: 19,
        ricci: 279,
        rational: 27,
        inverse: 40,
        'metric-dual': 27,
        basis: 49,
        cofactors: 48,
        linear: 67,
        kernel: 35,
      }[name],
    )
    assert.ok(r.claims.every((c) => c.closed && c.holds))
    const lean = polynomialLean(source)
    if (name === 'inverse' || name === 'metric-dual') {
      const values = evaluate(compile(r.exact.source)).values
      assert.match(lean, /\(_x0 : Int\)/)
      assert.match(lean, / ≠ 0/)
      assert.equal(r.extensions[0].from, 'Int')
      assert.equal(r.exact.assumptions[0].name, 'det')
      if (name === 'inverse') {
        assert.deepEqual(values.det, ['2'])
        assert.deepEqual(values.inverse, ['1/2', '-1/2', '-1/2', '3/2'])
      } else {
        assert.deepEqual(values.det, ['-3'])
        assert.deepEqual(values.flat, ['5/3', '-1/6'])
        assert.deepEqual(values.sharp, ['1/2', '2/3'])
      }
    }
    if (name === 'kernel') {
      const v = evaluate(compile(r.exact.source)).values
      assert.deepEqual(v.k, ['6', '4', '-2'])
      assert.deepEqual(v.z, ['0', '0'])
    }
    if (name === 'rational') {
      const values = evaluate(compile(r.exact.source)).values
      assert.deepEqual(values.left, ['17/42', '-1/21'])
      assert.deepEqual(values.average, ['2/3'])
      assert.equal(r.exact.domain, 'rational')
      assert.match(lean, /: Rat/)
    }
    if (name === 'ricci') {
      assert.match(lean, /-- _x5 = g\[2,3\]/)
      assert.deepEqual(evaluate(compile(r.exact.source)).values.Ric, [
        '4',
        '-2',
        '6',
        '8',
        '2',
        '0',
        '-4',
        '14',
        '10',
      ])
    }
    assert.doesNotMatch(lean, /\b(sorry|axiom|native_decide)\b/)
    assert.equal(
      lean.match(/theorem claim/g).length,
      r.exact.assertions.reduce((n, a) => n + a.components, 0),
    )
    if (name === 'duality') {
      const values = evaluate(compile(r.exact.source)).values
      assert.deepEqual(values.y, ['8', '-6', '-15'])
      assert.deepEqual(values.lhs, ['-65'])
      assert.deepEqual(values.u, ['12'])
    }
  })
}
test('agreement at one sample cannot close a false polynomial', () => {
  for (const [sample, holds] of [
    [maps, false],
    [maps.replace('1,0,3,1', '1,0,0,1'), true],
  ]) {
    const [c] = conform(commute, sample).claims
    assert.equal(c.holds, holds)
    assert.equal(c.closed, false)
  }
})
test('check spaces, dimensions, variance and all swap assumptions before specialization', () => {
  const [{ source, sample }, , swap] = pairs
  assert.throws(
    () =>
      conform(source, sample.replace('x : V', 'x : U').replace('space W', 'space U = 2\nspace W')),
    /matching types/,
  )
  assert.throws(
    () => conform(source, sample.replace('f : W* = covector', 'f : W = vector')),
    /matching types/,
  )
  assert.throws(
    () => conform(commute, 'space V = 1\nA : V -> V = matrix(1)\nB : V -> V = matrix(1)'),
    /Dimension mismatch/,
  )
  assert.throws(() => conform(swap.source, swap.sample.replace('0,2,-3', '1,2,-3')), /violates/)
  assert.throws(() => conform(swap.source, swap.sample.replace('1,2,3', '1,1,3')), /violates/)
})
test('distinct typed zeros and exact products beyond safe machine integers', () => {
  const law =
    'space V = 1\nsymbol a : Int\nsymbol x : V\ns = mul(a,a)\nz = sub(s,s)\nw = sub(x,x)\nprove z = zero\nprove w = zero'
  const r = conform(law, 'space V = 1\na : Int = scalar(999999999999)\nx : V = vector(1)')
  assert.deepEqual(evaluate(compile(r.exact.source)).values.s, ['999999999998000000000001'])
  assert.equal(r.exact.passed, true)
})
function lean(input, valid) {
  const result = spawnSync(process.env.LEAN_BIN, ['--stdin'], {
    input,
    encoding: 'utf8',
    timeout: 60000,
    windowsHide: true,
  })
  if (result.error) throw result.error
  const output = result.stdout + result.stderr
  assert.equal(result.status, valid ? 0 : 1, output.slice(0, 1500))
  if (!valid) assert.match(output, /grind.*failed|unsolved goals|decide.*is false/is)
}
test(
  'Lean checks both exports and rejects false laws and false instances',
  { skip: !process.env.LEAN_BIN },
  () => {
    for (const { source, sample } of pairs) {
      lean(polynomialLean(source), true)
      lean(emitLean(compile(conform(source, sample).exact.source)), true)
    }
    // Strip only the hypothesis in a one-component export. The kernel must not accept cancellation at zero.
    const cancellation = polynomialLean(
      'domain Rat\nsymbol x : Rat from Int\nassume nonzero(x)\none = scalar(1)\nr = div(x,x)\nprove r = one',
    )
    lean(cancellation, true)
    const withoutPremise = cancellation.replace('(h0 : (_x0 : Rat) ≠ 0)', '')
    assert.notEqual(cancellation, withoutPremise)
    lean(withoutPremise, false)
    const wrong = pairs[4].source.replace('5/6', '4/6')
    const mismatch = conform(wrong, pairs[4].sample)
    assert.equal(mismatch.claims[0].holds, false)
    assert.equal(mismatch.claims[0].closed, false)
    lean(polynomialLean(wrong), false)
    // Check actual inequalities. A tactic timeout on a false equality is inconclusive.
    const counterexample = emitLean(compile(mismatch.exact.source)).replace(
      /(theorem claim1_\d+ : \w+) = /g,
      '$1 ≠ ',
    )
    assert.equal(counterexample.match(/claim1_\d+ : \w+ ≠/g)?.length, 2)
    lean(counterexample, true)
    lean(polynomialLean(commute), false)
    lean(emitLean(compile(conform(commute, maps).exact.source)), false)
    lean(polynomialLean(pairs[2].source.replace('assume symmetric(S,1,2)', '')), false)
  },
)
