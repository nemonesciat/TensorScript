import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compile, evaluate, readProgram, print, location, explain } from '../src/core.ts'
import { functionExample, workbench } from '../src/bridge.ts'

test('six separate bracket calls close exactly, with source provenance', () => {
  const p = compile(functionExample),
    r = evaluate(p)
  assert.equal(p.format, 'tensorscript/3')
  assert.deepEqual(r.values.J, ['0', '0', '0', '0'])
  assert.deepEqual(r.checks, [true])
  assert.equal(p.nodes.filter((n) => n.op === 'sub').length, 6)
  assert.match(
    location(p.nodes.find((n) => n.name === 'first.inner.AB')),
    /cycle @ 17 → bracket @ 9 → 3/,
  )
  assert.notDeepEqual(r.values['first.inner.AB'], r.values['second.inner.AB'])
  assert.equal(
    evaluate(compile(functionExample.replace('sub(AB,BA)', 'add(AB,BA)'))).checks[0],
    false,
  )
})

test('function graph is reconstructed from source, including private locals', () => {
  const p = JSON.parse(readFileSync('examples/functions.json', 'utf8'))
  assert.deepEqual(compile(print(readProgram(p))), p)
  assert.equal(p.source.trim(), functionExample)
  for (const mutate of [
    (p) => p.nodes[3].stack[0].line++,
    (p) => p.nodes[4].args.reverse(),
    (p) => (p.source = p.source.replace('sub(', 'add(')),
    (p) => (p.nodes[0].extra = 1),
  ]) {
    const copy = structuredClone(p)
    mutate(copy)
    assert.throws(() => readProgram(copy), /differs/)
  }
  assert.throws(
    () => compile(functionExample + '\nleak = add(first.inner, A)'),
    /Define first.inner/,
  )
})

const dual = `space V = 2
space W = 2
def measure(f : W*, A : V -> W, x : V) : Int
  g = f[_i] A[^i,_j]
  return pair(g,x)
end
A : V -> W = matrix(1,2,3,4)
f : W* = covector(3,2)
x : V = vector(1,2)
r = measure(f,A,x)`
test('checked indexed bodies distinguish isomorphic spaces and duals', () => {
  assert.deepEqual(evaluate(compile(dual)).values.r, ['37'])
  for (const [from, to] of [
    ['x : V =', 'x : W ='],
    ['f : W* =', 'f : V* ='],
    ['measure(f,A,x)', 'measure(x,A,f)'],
    ['r =', 'r : V ='],
    ['measure(f,A,x)', 'measure(f,A)'],
  ])
    assert.throws(() => compile(dual.replace(from, to)), /Line 10/)
})
test('check unused bodies, binding, closure and ordering', () => {
  for (const [from, to] of [
    [': Int', ': V'],
    ['g =', 'f ='],
    ['x : V)', 'f : V)'],
    ['pair(g,x)', 'pair(g,y)'],
    ['pair(g,x)', 'measure(f,A,x)'],
    ['end', ''],
    ['end', 'y = add(x,x)\nend'],
    ['def measure', 'def add'],
  ])
    assert.throws(() => compile(dual.split('r = measure')[0].replace(from, to)))
})
test('return parameters and local literals without capturing other names', () => {
  const p = compile(`space V = 1
def identity(x : V) : V
  return x
end
def unit(x : V) : V
  one : V = vector(1)
  return one
end
one : V = vector(9)
a = identity(one)
b = unit(a)
c = add(a,b)`)
  assert.deepEqual(evaluate(p).values.c, ['10'])
  assert.equal(explain(p, 'a', 0).terms[0].value, '9')
  assert.match(workbench(p), /add\(T1_one,T3_b\)/)
})
test('bounds apply to expanded nodes and nested calls', () => {
  assert.throws(
    () =>
      compile(functionExample + '\nfour = cycle(A,B,C)\nfive = cycle(A,B,C)\nsix = cycle(A,B,C)'),
    /40 definitions/,
  )
  const chain = Array.from(
    { length: 9 },
    (_, i) =>
      'def F' + i + '(x : V) : V\nreturn ' + (i ? 'F' + (i - 1) + '(x)' : 'add(x,x)') + '\nend',
  ).join('\n')
  assert.throws(() => compile('space V = 1\n' + chain + '\nx : V = vector(1)\ny = F8(x)'), /depth/)
})
