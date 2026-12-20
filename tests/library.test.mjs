import { test } from 'node:test'
import assert from 'node:assert/strict'
import { compile, evaluate, explain, readProgram, print } from '../src/core.ts'
import { library } from '../src/language/catalog.ts'
import { exampleFor, definition } from '../src/language/imports.ts'
import { emitLean } from '../src/lean.ts'

test('each offline import agrees with its editable definition and survives JSON', () => {
  assert.equal(new Set(library.map((e) => e.id)).size, library.length)
  for (const entry of library) {
    const source = exampleFor(entry)
    const graph = compile(source)
    const copy = readProgram(JSON.parse(JSON.stringify(graph)))
    assert.equal(print(copy), source)
    assert.ok(copy.checks.length > 0 && evaluate(copy).checks.every(Boolean), entry.id)
    assert.match(emitLean(copy), new RegExp(entry.id))
    const expanded = source.replace(/^import .+$/m, definition(entry))
    assert.deepEqual(evaluate(compile(expanded)), evaluate(graph), entry.id)
  }
})

test('volume uses all 27 components of the alternating tensor', () => {
  const basis = ['1,0,0', '0,1,0', '0,0,1']
  for (const [i, x] of basis.entries())
    for (const [j, y] of basis.entries())
      for (const [k, z] of basis.entries()) {
        const p = compile(`space T = 3
import geometry.leviCivita as epsilon
x : T = vector(${x})
y : T = vector(${y})
z : T = vector(${z})
v = epsilon(x,y,z)`)
        const sign = ((j - i) * (k - i) * (k - j)) / 2
        assert.equal(evaluate(p).values.v[0], String(sign))
      }
})

test('a non-diagonal metric with integer inverse gives a true covector and raises back', () => {
  const p = compile(`space V = 2
import metric.flat
import metric.sharp
G : V -> V = matrix(2,1,1,1)
H : V -> V = matrix(1,-1,-1,2)
x : V = vector(3,4)
a = flat(G,x)
y = sharp(H,a)
assert y = x`)
  assert.deepEqual(evaluate(p).values.a, ['10', '7'])
  assert.deepEqual(explain(p, 'a', 1).terms, [{ left: 1, value: '7' }])
  assert.equal(p.nodes.find((n) => n.name === 'a').kind, 'covector')
  assert.deepEqual(evaluate(p).checks, [true])
})

test('library calls compose with user functions and retain origin', () => {
  const p = compile(`space T = 2
import algebra.commutator(T) as bracket
def invariant(A : T -> T, B : T -> T) : Int
  c = bracket(A,B)
  return trace(c)
end
M : T -> T = matrix(1,2,3,4)
t = invariant(M,M)`)
  assert.deepEqual(evaluate(p).values.t, ['0'])
  assert.deepEqual(p.nodes[1].origin, { id: 'algebra.commutator', step: 2 })
  assert.equal(p.nodes[1].stack.length, 2)
  p.nodes[1].origin.step++
  assert.throws(() => readProgram(p))
})

test('reject untrusted paths, incompatible dimensions, invalid types and collisions', () => {
  for (const decl of [
    'import ../../bad',
    'import geometry.leviCivita(V)',
    'import metric.flat(W)',
    'import fake.flat',
    'import metric.flat(V,V)',
    'import metric.flat as pair',
    'import metric.flat\nimport metric.flat',
    'import metric.flat as V',
    'import metric.flat(V) as 4',
  ]) {
    assert.throws(() => compile('space V = 2\n' + decl + '\na = scalar(1)'), /Line [23]/)
  }
  for (const bad of ['asRow(a)', 'asColumn(a)', 'mul(x,x)', 'asColumn(x)'])
    assert.throws(() => compile('space V = 2\na = scalar(1)\nx : V = vector(1,2)\nu = ' + bad))
})
