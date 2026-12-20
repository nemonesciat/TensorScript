import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { compile, evaluate } from '../src/core.ts'
import { emitLean } from '../src/lean.ts'

const read = (name) =>
  readFileSync(new URL('../examples/' + name + '.tsr', import.meta.url), 'utf8')
const run = (source) => evaluate(compile(source))

test('Jacobi combines three nonzero terms and catches a sign error', () => {
  const source = read('nested-jacobi')
  const { values, checks } = run(source)
  assert.deepEqual(checks, [true])
  assert.deepEqual(values.J, ['0', '0', '0', '0'])
  for (const name of ['first', 'second', 'third'])
    assert.ok(values['J.' + name].some((v) => v !== '0'))
  assert.deepEqual(run(source.replace('add(add(', 'sub(add(')).checks, [false])
})

test('twice Einstein contracts the supplied inverse and Ricci tensors', () => {
  const source = read('einstein')
  const { values, checks } = run(source)
  assert.deepEqual(checks, [true, true])
  assert.deepEqual(values.twoG, ['0', '0', '0', '0', '0', '0', '0', '0', '-2'])
  const changed = source.replace('inverse : [V V] = tensor(1', 'inverse : [V V] = tensor(2')
  assert.deepEqual(run(changed).checks, [false, false])
})

test('lattice costs survive a change of orientation but require full rank', () => {
  const source = read('lattice-cost')
  const { values, checks } = run(source)
  assert.deepEqual(checks, [true, true, true, true])
  assert.deepEqual([values.a, values.b, values.ab].flat(), ['6', '10', '60'])
  assert.deepEqual([values.cost2, values.cost3, values.cost5].flat(), ['2', '1', '1'])
  const flipped = run(source.replace('2,0,0,3', '0,2,3,0'))
  assert.deepEqual(flipped.values.ab, ['-60'])
  assert.deepEqual(flipped.checks, checks)
  assert.throws(() => run(source.replace('2,0,0,3', '2,0,0,0')), /infinite/)
})

for (const name of [
  'nested-jacobi',
  'einstein',
  'lattice-cost',
  'probe',
  'dimension',
  'dual-composition',
  'trace-free',
]) {
  test(name + ' produces concrete Lean obligations', () => {
    const text = emitLean(compile(read(name)))
    assert.match(text, /theorem /)
    assert.doesNotMatch(text, /\b(sorry|axiom|native_decide)\b/)
    if (process.env.LEAN_BIN) {
      const result = spawnSync(process.env.LEAN_BIN, ['--stdin'], {
        input: text,
        encoding: 'utf8',
        windowsHide: true,
        timeout: 30000,
      })
      if (result.error) throw result.error
      assert.equal(result.status, 0, result.stdout + result.stderr)
    }
  })
}
