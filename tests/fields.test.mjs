import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compileFields, sampleField, isFieldSource } from '../src/fields/calculus.ts'
const demo = (id) => compileFields(readFileSync('examples/field-' + id + '.tsr', 'utf8'))
test('the chart orders Jacobian rows by output, columns by axis', () => {
  const p = demo('flow')
  const probe = (name, h = 0.1) => sampleField(p, name, [2, 3, 4], h)
  assert.deepEqual(probe('D').values, [12, -1, 0, 1, 6, 0, 4, 0, 2])
  assert.deepEqual(probe('spin').values, [0, -4, 2])
  assert.deepEqual(probe('expansion').values, [20])
  assert.ok(Math.abs(probe('D').errors[0] - 0.01) < 1e-10)
  assert.ok(Math.abs(probe('D', 0.05).errors[0] - 0.0025) < 1e-10)
  assert.ok(p.checks[0].pass)
  for (const [point, h] of [
    [[0, 1], 1],
    [[1, 2, 3], 0],
    [[1, 2, 3], 1e-30],
    [[NaN, 1, 2], 1],
  ])
    assert.throws(() => sampleField(p, 'D', point, h))
})
test('alternating signs and exact polynomial identities across the chart', () => {
  const p = demo('forms')
  assert.deepEqual(sampleField(p, 'beta', [2, 3, 4], 0.1).values, [4, 9, 4])
  assert.ok(p.checks[0].pass)
  assert.deepEqual(p.nodes.at(-1).components, ['0'])
  const q = demo('metric')
  assert.deepEqual(sampleField(q, 'change', [2, 3], 0.1).values, [4, 3, 3, 0])
  assert.deepEqual(sampleField(q, 'H', [2, 3], 0.1).values, [6, 4, 4, 18])
  assert.ok(q.checks[0].pass)
})
test('invalid operations fail with context, checks are not pointwise', () => {
  const prefix = '# test\nchart Plane(u,v)\nf = scalar(u*v)\n'
  assert.ok(isFieldSource(prefix))
  assert.equal(compileFields(prefix + 'assert f = zero').checks[0].pass, false)
  for (const s of [
    'g = vector(u)',
    'a = d(g)',
    'f = scalar(2)',
    'v = scalar(1)',
    'B = curl(f)',
    'h = partial(f,x)',
    'g = grad(f)\nassert g = f',
    'a = vector(u,v)\nc = curl(a)',
  ])
    assert.throws(() => compileFields(prefix + s), /Line/)
  assert.throws(() => compileFields('chart C(x,x)\nf = scalar(x)'))
})
