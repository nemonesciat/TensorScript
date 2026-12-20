import test from 'node:test'
import assert from 'node:assert/strict'
import { compile, evaluate, readProgram, print, explain } from '../src/core.ts'

const source = `space V = 2
def bracket(A : V -> V, B : V -> V) : V -> V
  return sub(compose(A,B),compose(B,A))
end
def cyclic(A : V -> V, B : V -> V, C : V -> V) : V -> V
  return bracket(A,bracket(B,C))
end
A : V -> V = matrix(1,2,3,4)
B : V -> V = matrix(3,1,0,2)
C : V -> V = matrix(0,3,2,0)
J = add(add(cyclic(A,B,C),cyclic(B,C,A)),cyclic(C,A,B))
Z = sub(A,A)
assert J = Z`

test('inline Jacobi has distinct nested bindings and keeps both source frames', () => {
  const p = compile(source)
  const r = evaluate(p)
  assert.deepEqual(r.checks, [true])
  assert.deepEqual(r.values.J, ['0', '0', '0', '0'])
  assert.notDeepEqual(r.values['J.1a.1a'], r.values['J.1a.2a'])
  const n = p.nodes.find((n) => n.name === 'J.1a.1a.$return.2a')
  assert.equal(n.line, 3)
  assert.deepEqual(n.stack, [
    { fn: 'cyclic', line: 11 },
    { fn: 'bracket', line: 6 },
  ])
  assert.deepEqual(
    n.args.map((k) => p.nodes.find((node) => node.name === k).args),
    [
      ['B', 'C'],
      ['C', 'B'],
    ],
  )
  assert.equal(print(readProgram(p)), source)
  assert.equal(evaluate(compile(source.replace('sub(compose', 'add(compose'))).checks[0], false)
})

test('typed parameters give nested literals a domain', () => {
  const p = compile(`space V = 2
def linearForm(x : V) : Int
  cov : V* = covector(3,4)
  return pair(cov,x)
end
value = linearForm(vector(3,4))`)
  assert.deepEqual(evaluate(p).values.value, ['25'])
})

test('nested primitives use source-backed graphs and stable numeric paths', () => {
  const p = compile('space V = 1\nleft = add(scalar(3),mul(scalar(4),scalar(5)))')
  assert.equal(p.format, 'tensorscript/3')
  assert.deepEqual(evaluate(readProgram(p)).values.left, ['23'])
  assert.equal(explain(p, 'left.2a', 0).terms[0].value, '20')
  assert.deepEqual(
    p.nodes.map((n) => n.line),
    [2, 2, 2, 2, 2],
  )
})

test('arguments obey scope, type, nesting depth and expanded graph bounds', () => {
  for (const rhs of [
    'bracket(A,bracket(A,C),C)',
    'bracket(A,bracket(A,))',
    'bracket(A,bracket(A,C)))',
    'bracket(A,bracket(A,C)',
    'bracket(A,trace(C))',
    'add(sub(A,C),J.1a)',
    'bracket(A,missing(A,C))',
  ]) {
    assert.throws(() => compile(source + '\nq = ' + rhs), /Line 14/)
  }
  const prefix = 'space V = 1\nx = scalar(1)\n'
  assert.throws(() => compile(prefix + 'y = ' + 'add(x,'.repeat(9) + 'x' + ')'.repeat(9)), /depth/)
  assert.throws(
    () =>
      compile(
        prefix +
          Array.from({ length: 38 }, (_, i) => 'x' + i + ' = scalar(1)\n').join('') +
          'y = add(x,scalar(1))',
      ),
    /40 definitions/,
  )
})
