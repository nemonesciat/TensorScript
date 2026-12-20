import test from 'node:test'
import assert from 'node:assert/strict'
import { compile, evaluate } from '../src/core.ts'
import { exampleFor } from '../src/language/imports.ts'
import { domains } from '../src/language/domains.ts'
import { emitLean } from '../src/lean.ts'

test('local certificates handle signs and reject infinite or unsupported valuations', () => {
  const run = (x, p) =>
    compile(
      'space V = 1\nx = scalar(' + x + ')\np = scalar(' + p + ')\nv = ord(x,p)\nc = primePart(x,p)',
    )
  for (const prime of [2, 3, 5, 7])
    for (let e = 0; e < 9; e++) {
      const p = run(-11 * prime ** e, prime)
      assert.equal(evaluate(p).values.v[0], String(e))
      assert.equal(evaluate(p).values.c[0], String(prime ** e))
      assert.match(emitLean(p), /theorem localCert/)
    }
  assert.throws(() => evaluate(run(0, 3)), /infinite/)
  assert.throws(() => evaluate(run(16, 4)), /prime/)
})

test('finite quantifier change distinguishes a witness from a universal law', () => {
  const source = exampleFor(domains.find((e) => e.id === 'logic.swap'))
  assert.deepEqual(evaluate(compile(source)).checks, [true])
  assert.deepEqual(evaluate(compile(source.replace('exists', 'forall'))).checks, [false])
  const missing = compile(source.replace('S = swap(T)', 'S : [V* V*] = tensor(0,0,0,0)'))
  assert.deepEqual(evaluate(missing).checks, [false])
  assert.throws(() => emitLean(missing), /witness/)
  assert.throws(() => compile(source.replace('_i,_j :', '_i :')))
})
