import { test } from 'node:test'
import assert from 'node:assert/strict'
import { atlasPlan, atlasSource, geodesicAtlas as run } from '../src/fields/geodesic-atlas.ts'
import { atlasExamples as demos } from '../src/atlas-examples.ts'
import { mathIR, readIR } from '../src/ir.ts'
const [sphere, torus, conflict] = demos
test('chart derivative on the equator and conjugation', () => {
  const p = atlasPlan(sphere)
  p.centers = [
    [0, 0],
    [0.5, 0],
    [1, 0],
  ]
  p.probe = [0, 0]
  const r = run(atlasSource(p))
  assert.ok(Math.abs(r.transitions.AC[3] - 1 / Math.sin(1)) < 1e-12)
  assert.ok(Math.abs(r.result.tensor[1] - Math.sin(1)) < 1e-12)
  assert.ok(r.closure < 1e-12)
})
test('two routes agree, cuts remove routes, feature matches alone do not glue', () => {
  const r = run(sphere)
  assert.ok(r.closure < 1e-12)
  for (const [a, b] of [r.result.trace, r.result.determinant]) assert.ok(Math.abs(a - b) < 1e-12)
  assert.ok(run(torus).result.compatible)
  assert.equal(run(conflict).result.compatible, false)
  assert.equal(run(sphere.replace('AB,BC,AC', 'AB')).result, null)
  assert.equal(run(sphere.replace('AB,BC,AC', 'AC')).route, 'A → C')
  assert.equal(run(sphere.replace('1.65', '.1')).result, null)
})
test('sphere antipode and periodic ties', () => {
  for (const [s, y, n] of [
    [sphere, 0, 'infinite'],
    [torus, 0, '2'],
    [torus, Math.PI, '4'],
  ]) {
    const p = atlasPlan(s)
    p.centers[0] = [0, 0]
    p.probe = [Math.PI, y]
    const a = run(atlasSource(p))
    assert.equal(a.charts[0].multiplicity, n)
    assert.equal(a.result, null)
  }
})
test('atlas IR validates replay and rejects bad coordinates, edges and tensors', () => {
  for (const s of demos) {
    const ir = mathIR(s)
    assert.deepEqual(readIR(ir), ir)
    ir.radius = 0
    assert.throws(() => readIR(ir))
  }
  for (const bad of ['AB,AB', 'AC,BA', 'AA'])
    assert.throws(() => run(sphere.replace('AB,BC,AC', bad)))
  assert.throws(() => run(sphere.replace('0.12', '2')))
  assert.throws(() => run(sphere.replace('auto', '2,1,0,NaN')))
})
