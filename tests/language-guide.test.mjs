import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compile, evaluate } from '../src/core.ts'
import { algebra } from '../src/algebra.ts'
import { mathIR, readIR } from '../src/ir.ts'

const read = (path) =>
  readFileSync(new URL('../' + path, import.meta.url), 'utf8').replaceAll('\r\n', '\n')
const block = (path) => read(path).split('```text\n')[1].split('```')[0].trim()

test('README: indexed and named pullback agree', () => {
  const source = block('README.md')
  assert.equal(source, read('examples/pullback.tsr').split('\n').slice(1).join('\n').trim())
  const result = evaluate(compile(source))
  assert.deepEqual(result.values.y, ['4', '1', '1'])
  assert.deepEqual(result.values.g, ['2', '7'])
  assert.deepEqual(result.values.left, ['11'])
  assert.deepEqual(result.checks, [true])
  const named = source
    .replace('A[^i,_j] x[^j]', 'apply(A,x)')
    .replace('f[_i] A[^i,_j]', 'pull(f,A)')
  assert.deepEqual(evaluate(compile(named)), result)
  const graph = JSON.parse(JSON.stringify(mathIR(source)))
  assert.equal(readIR(graph).mode, 'tensor')
  graph.nodes[0].name = 'changed'
  assert.throws(() => readIR(graph), /disagrees/)
})

test('Symbolic pullback has a zero polynomial residual', () => {
  const { checks } = algebra(compile(read('examples/pullback-symbolic.tsr')))
  assert.equal(checks.length, 1)
  assert.equal(checks[0].closed, true)
  assert.equal(checks[0].residual[0].text, '0')
})

test('Equal dimensions do not identify spaces', () => {
  const source = block('tools/wiki/Home.md')
  assert.deepEqual(evaluate(compile(source)).values.value, ['18'])
  assert.throws(() => compile(source.replace('pair(f,y)', 'pair(f,x)')), /lower slot needs W/)
})

test('A valid permutation can change the answer without changing the type', () => {
  const source = block('tools/wiki/Exact-Core.md')
  assert.deepEqual(evaluate(compile(source)).checks, [true])
  assert.deepEqual(evaluate(compile(source.replace('-> ^j,^i', '-> ^i,^j'))).checks, [false])
  assert.throws(() => compile(source.replace('x[^k]', 'x[_k]')), /Expected/)
})
