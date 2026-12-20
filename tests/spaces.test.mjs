import { explain } from '../src/core.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compile, readProgram, print, evaluate, dimensions, describe } from '../src/core.ts'
import { pullbackExample, workbench } from '../src/bridge.ts'
const example = compile(pullbackExample)
test('nominal slots, exact values and canonical interchange', () => {
  assert.equal(example.format, 'tensorscript/2')
  assert.equal(describe(example, example.nodes[0]), 'V -> W · 3×2')
  assert.deepEqual(example.nodes[4].slots, { upper: null, lower: 'V' })
  assert.deepEqual(evaluate(example).values.g, ['2', '7'])
  assert.deepEqual(evaluate(example).values.left, ['11'])
  assert.deepEqual(evaluate(example).checks, [true])
  assert.deepEqual(compile(print(readProgram(JSON.parse(JSON.stringify(example))))), example)
  assert.deepEqual(compile(readFileSync('examples/pullback.tsr', 'utf8')), example)
  assert.deepEqual(
    readProgram(JSON.parse(readFileSync('examples/distribute.json', 'utf8'))),
    compile(readFileSync('examples/distribute.tsr', 'utf8')),
  )
})
test('equal dimensions never identify spaces or duals', () => {
  const env =
    'space V = 2\nspace W = 2\nx : V = vector(1,2)\ny : W = vector(1,2)\nf : W* = covector(1,2)\nA : V -> W = matrix(1,0,0,1)\n'
  for (const bad of [
    'assert x = y',
    'assert f = y',
    'u = add(x,y)',
    'u = apply(A,y)',
    'u = compose(A,A)',
    'u = trace(A)',
    'u = pair(f,x)',
    'u = pull(f,outer)',
    'u = pair(y,y)',
    'u : V = apply(A,x)',
    'u = A[^i,_j] y[^j]',
    'u = f[^i] y[^i]',
    'u = A[^i,_j] x[^i]',
    'u = x[^i] x[^i]',
    'u = A[^i,_i] x[^i]',
    'u = A[^i,_j] x[_j]',
    'u : V* = vector(1,2)',
    'u = vector(1,2)',
    'u : W = vector(1,2,3)',
  ])
    assert.throws(() => compile(env + bad), /Line 7/, bad)
  assert.throws(() => compile(env + 'u = apply(A,y)'), /needs V .*supplies W/)
})
test('json metadata and line order cannot bypass type checking', () => {
  for (const change of [
    (p) => (p.nodes[3].slots.upper = 'V'),
    (p) => (p.nodes[2].slots.lower = 'V'),
    (p) => (p.spaces[0].dimension = 3),
    (p) => (p.spaces[0].line = 12),
    (p) => (p.spaces[0].name = 'W'),
    (p) => (p.nodes[1].args[0] = '+2'),
    (p) => (p.nodes[0].slots.extra = 1),
    (p) => (p.nodes[1].slots.upper = 'V\nBad'),
    (p) => delete p.spaces,
    (p) => (p.nodes[1].args[0] = 'x,3'),
    (p) => (p.nodes[6].kind = 'vector'),
  ]) {
    const p = structuredClone(example)
    change(p)
    assert.throws(() => readProgram(p))
  }
})
test('pullback law across all 64 supported shape pairs', () => {
  for (let m = 1; m <= 8; m++)
    for (let n = 1; n <= 8; n++) {
      const entries = Array.from({ length: m * n }, (_, i) => (i % 7) - 3)
      const x = Array.from({ length: n }, (_, i) => i - 1)
      const f = Array.from({ length: m }, (_, i) => 3 - i)
      const program = compile(
        [
          'space V = ' + n,
          'space W = ' + m,
          'A : V -> W = matrix(' + entries + ')',
          'x : V = vector(' + x + ')',
          'f : W* = covector(' + f + ')',
          'y = apply(A,x)',
          'g = pull(f,A)',
          'a = pair(f,y)',
          'b = pair(g,x)',
          'assert a = b',
        ].join('\n'),
      )
      const result = evaluate(program)
      assert.deepEqual(result.checks, [true])
      const expected = entries.reduce((s, v, i) => s + v * x[i % n] * f[Math.floor(i / n)], 0)
      assert.equal(result.values.a[0], String(expected))
      assert.deepEqual(dimensions(program, program.nodes[0]), [m, n])
      if (m > 3 || n > 3) assert.throws(() => workbench(program), /three coordinates/)
    }
})
test('cyclic trace and rank-one trace', () => {
  const p = compile(readFileSync('examples/trace.tsr', 'utf8'))
  assert.deepEqual(evaluate(p).checks, [true, true, true, true])
  assert.deepEqual(compile(print(p)), p)
})
test('one component still has a type and dimension bounds are enforced', () => {
  assert.throws(
    () => compile('space V = 1\nx : V = vector(1)\ny = scalar(1)\nassert x = y'),
    /matching types/,
  )
  for (const d of ['0', '9', '-1', '1.2'])
    assert.throws(() => compile('space V = ' + d + '\nx : V = vector(0)'))
})

test('explain walks the exact contracted coordinates', () => {
  assert.deepEqual(explain(example, 'right', 0), {
    value: '11',
    terms: [
      { left: 0, right: 0, value: '4' },
      { left: 1, right: 1, value: '7' },
    ],
  })
  assert.deepEqual(
    explain(example, 'g', 1).terms.map((t) => t.right),
    [1, 3, 5],
  )
  assert.throws(() => explain(example, 'x', 2))
})
