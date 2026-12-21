import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { inspectField, inspectionPlan, inspectionSource } from '../src/fields/inspector.ts'
import { mathIR, readIR } from '../src/ir.ts'
import { jet } from '../src/fields/jets.ts'
const wave = readFileSync('examples/inspect-wave.tsr', 'utf8'),
  mixed = readFileSync('examples/inspect-mixed.tsr', 'utf8')
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-10, x + ' vs ' + y)
test('mixed terms reproduce quartics and coefficient normalization', () => {
  const { results } = inspectField(mixed)
  for (const p of results) {
    assert.equal(p.errors[4], 0)
    assert.equal(p.errors[3], 1)
    assert.equal(p.grid.flat().length, 289)
  }
  assert.equal(results[0].terms.find((t) => t.i === 2 && t.j === 2).coefficient, 1)
})
test('non-polynomial slice agrees with independent jets, reciprocal and sixth order', () => {
  const src = wave
    .replace('sin(x+y)*exp(-z)', 'sin(x+y)*exp(-z)/(1+x^2)')
    .replace('axes = x,y', 'axes = z,x')
    .replace('order = 3', 'order = 6')
  const { plan, results } = inspectField(src)
  for (const { terms, point, values } of results) {
    const j = jet(plan.components[0], plan.vars, point)
    const c = (i, k) => terms.find((t) => t.i === i && t.j === k).coefficient
    near(c(0, 0), j.v)
    near(c(1, 0), j.d[2])
    near(c(0, 1), j.d[0])
    near(c(1, 1), j.h[6])
    near(2 * c(0, 2), j.h[0])
    assert.equal(values.length, 4)
  }
  const p = inspectField(
    mixed.replace('x^2*y^2+x^3-y', 'exp(x+y)').replace('order = 4', 'order = 6'),
  ).results[0]
  near(p.terms.find((t) => t.i === 3 && t.j === 3).coefficient, 1 / 36)
})
test('probe round trip, higher slot shapes and invalid inputs', () => {
  const p = inspectionPlan(wave)
  assert.deepEqual(inspectionPlan(inspectionSource(p)), p)
  const ir = mathIR(wave)
  assert.deepEqual(readIR(ir), ir)
  ir.radius = 2
  assert.throws(() => readIR(ir))
  const high = inspectField(
    wave
      .replace('2,2', '1,2,2')
      .replace('component = 1', 'component = 4')
      .replace('order = 3', 'order = 0'),
  )
  assert.equal(high.results[2].terms[0].coefficient, 2)
  for (const [k, v] of [
    ['order = 3', 'order = 7'],
    ['axes = x,y', 'axes = z,z'],
    ['component = 1', 'component = 0'],
    ['shape = 2,2', 'shape = 3,2'],
    ['sin(x+y)', '1/x'],
    ['B =', 'A ='],
    ['radius = 0.75', 'radius = NaN'],
  ])
    assert.throws(() => inspectField(wave.replace(k, v)))
})
