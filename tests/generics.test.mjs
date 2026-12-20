import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compile, evaluate, readProgram, print } from '../src/core.ts'
const example = (name) => readFileSync('examples/' + name + '.tsr', 'utf8')
test('alternation specializes every free and contracted axis in dimensions 1 through 8', () => {
  for (let n = 1; n <= 8; n++) {
    const source = example('dimension').replace('V = 3', 'V = ' + n)
    const p = compile(source)
    const r = evaluate(readProgram(JSON.parse(JSON.stringify(p))))
    assert.equal(print(p), source)
    assert.deepEqual(r.values.actual, [String(n * (n - 1))])
    assert.deepEqual(
      r.values.partial,
      Array.from({ length: n * n }, (_, i) => String(i % (n + 1) === 0 ? n - 1 : 0)),
    )
    assert.deepEqual(r.values.baseline, ['2'])
    assert.deepEqual(r.checks, [true, true])
    assert.deepEqual(p.nodes.find((v) => v.name === 'R.direct').wire.sizes, [n, n, n, n])
  }
})
test('dual pullback respects each named space, including equal dimensions', () => {
  const s = example('dual-composition')
  const r = evaluate(compile(s))
  assert.deepEqual(r.values.left, ['-1', '0'])
  assert.deepEqual(r.values.after, ['-3'])
  assert.throws(() => compile(s.replace('f : W*', 'f : U*')), /already denotes/)
  assert.throws(() => compile(s.replace('f : W* = covector', 'f : W = vector')), /matching types/)
  assert.deepEqual(
    evaluate(compile(s.replace('dual(A,dual(B,f))', 'dual<X,Y>(A,dual<Y,Z>(B,f))'))),
    r,
  )
})
test('dimension and identity are regenerated through generic wrappers', () => {
  const s = example('trace-free')
    .replace(
      'A : V -> V =',
      'def wrap<T>(z : T -> T) : T -> T\nreturn removeTrace(z)\nend\nA : V -> V =',
    )
    .replace('spacePart = removeTrace', 'spacePart = wrap')
  const p = compile(s)
  const r = evaluate(p)
  assert.deepEqual(r.values.plane, ['2', '2', '0', '-2'])
  assert.deepEqual(r.values.spacePart, ['-3', '3', '0', '0', '0', '3', '3', '0', '3'])
  const n = p.nodes.find((n) => n.generator?.space === 'W')
  assert.deepEqual(
    n.stack.map((f) => f.types),
    [['W'], ['W']],
  )
  n.stack[0].types = ['V']
  assert.throws(() => readProgram(p), /differs/)
})
const head = 'space V = 2\nspace W = 2\n'
test('generic products preserve the concrete type of projections', () => {
  const s =
    head +
    'structure Probe<T>(point : T, form : T*)\nx : V = vector(1,2)\nf : V* = covector(2,3)\ns = Probe(x,f)\ny = pair(s.form,s.point)'
  assert.deepEqual(evaluate(compile(s)).values.y, ['8'])
  assert.throws(() => compile(s.replace('f : V*', 'f : W*')), /already denotes/)
})
test('formal axes cannot be conflated or used to size a fixed literal', () => {
  for (const decl of [
    'bad<X,X>(x : X) : X\nreturn x',
    'bad<W>(x : W) : W\nreturn x',
    'bad<X,Y>(x : X) : Y\nreturn x',
    'bad<X>(x : X) : X\nreturn vector(3)',
  ]) {
    assert.throws(() => compile(head + 'def ' + decl + '\nend\ny = dim(V)'))
  }
  const f = head + 'def keep<X>(x : X) : X\nreturn x\nend\n'
  assert.deepEqual(evaluate(compile(f + 'z = keep<W>(vector(3,4))')).values.z, ['3', '4'])
  for (const call of ['keep(vector(3,4))', 'keep<V,W>(vector(3,4))', 'keep<Missing>(vector(3,4))'])
    assert.throws(() => compile(f + 'z = ' + call))
})
test('bounds apply after substitution, including contracted coordinates', () => {
  const f =
    'space V = 8\ndef large<X>(A : X -> X) : Int\nreturn A[^a,_a] A[^b,_b] A[^c,_c] A[^d,_d] A[^e,_e] A[^f,_f] -> Int\nend\nr = large(identity(V))'
  assert.throws(() => compile(f), /work limit/)
  const t =
    'space V = 8\ndef large<X>(A : X -> X) : [X X X X* X* X*]\nreturn A[^a,_b] A[^c,_d] A[^e,_f] -> ^a,^c,^e,_b,_d,_f\nend\nr = large(identity(V))'
  assert.throws(() => compile(t), /16384/)
})

import { sweep } from '../src/sweep.ts'
test('dimension sweep isolates incompatible data from failed assertions and preserves comments', () => {
  const runs = [
    ...sweep(
      example('dimension')
        .replace('V = 3', 'V = 3 # example = 7')
        .replace('scalar(1)', 'scalar(2)'),
      'V',
      'actual',
    ),
  ]
  assert.deepEqual(
    runs.map((r) => r.preview[0]),
    ['0', '2', '6', '12', '20', '30', '42', '56'],
  )
  assert.ok(runs.every((r) => r.script.includes('# example = 7') && r.checks[0] === false))
  const fixed = [...sweep(example('dual-composition'), 'V', 'left')]
  assert.equal(fixed.filter((r) => r.error).length, 7)
  assert.deepEqual(fixed[2].preview, ['-1', '0'])
  assert.throws(() => [...sweep(example('dimension'), 'X', 'actual')], /Unknown space/)
})
