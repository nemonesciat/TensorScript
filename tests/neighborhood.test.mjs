import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { intersections } from '../src/fields/intersections.ts'
import { localStudy, surfacePatch } from '../src/fields/local.ts'
import { mathIR, readIR } from '../src/ir.ts'
const src = readFileSync('examples/local-fold.tsr', 'utf8')
test('independent material points agree in space on moving arcs', () => {
  for (const t of [0, 0.1, 0.9, 1]) assert.deepEqual(intersections(t), [])
  for (const t of [0.22, 0.31, 0.4, 0.499, 0.5, 0.55, 0.69, 0.79]) {
    const arcs = intersections(t, 64)
    assert.ok(arcs.length >= 2)
    for (const { first: a, second: b, gap } of arcs.flat()) {
      assert.ok(gap < 1e-8)
      assert.ok(Math.hypot(a.lon - b.lon, a.lat - b.lat) > 1)
    }
  }
  assert.equal(intersections(0.5).length, 6)
  assert.throws(() => intersections(0.4, 50000))
})
test('rank loss at fold and quadratic remainder', () => {
  const s = localStudy(src).patch
  assert.equal(s.rank, 1)
  assert.equal(s.min, 0)
  assert.equal(s.error, 0.0625)
  assert.equal(localStudy(src.replace('0,0', '0,1')).patch.rank, 2)
  assert.equal(localStudy(src.replace('y^2', 'y')).patch.error, 0)
  assert.equal(localStudy(src.replace('0.25', '0.125')).patch.error, s.error / 4)
  assert.throws(() => localStudy(src.replace('0.25', '-1')))
  assert.throws(() => localStudy(src.replace('y^2', '1/y')))
  const ir = mathIR(src)
  assert.deepEqual(readIR(ir), ir)
  ir.x = 2
  assert.throws(() => readIR(ir))
})
test('crossing is locally regular, zoom converges and pole neighborhoods remain finite', () => {
  const { patch, arcs } = localStudy(readFileSync('examples/local-crossing.tsr', 'utf8'))
  assert.equal(patch.rank, 2)
  assert.ok(arcs.length)
  assert.ok(surfacePatch(0.5, 90, 24.469800520702194, 0.01).error < patch.error)
  assert.ok(Number.isFinite(surfacePatch(0.35, 179, 89.9, 0.2).error))
})
