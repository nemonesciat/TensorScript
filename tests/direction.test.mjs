import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { geometry } from '../src/fields/geometry.ts'
import { tidalHistory } from '../src/fields/tides.ts'
import { compileFields, sampleField } from '../src/fields/calculus.ts'
import { relief, travel } from '../src/fields/relief.ts'
const example = (id) => readFileSync('examples/' + id + '.tsr', 'utf8')
const pin = { x: 0, y: 0, width: 1.1, height: 0, stretch: 0.23, angle: 35 }
const near = (x, y, eps = 1e-8) => assert.ok(Math.abs(x - y) < eps, x + ' vs ' + y)
test('anisotropy preserves area, turns cross terms and keeps generated source executable', () => {
  const a = relief([pin]).sample(0, 0),
    b = relief([{ ...pin, angle: 125 }]).sample(0, 0)
  near(a.E * a.G - a.F * a.F, 1)
  near(a.F, -b.F)
  near(a.E, b.G)
  assert.ok(a.F > 0.3)
  const f = relief(
    Array(3).fill({ ...pin, x: -1, y: -1, height: -0.32, angle: -71, stretch: -0.25 }),
  )
  geometry(f.source)
  assert.throws(() => relief([{ ...pin, stretch: 0.26 }]))
})
test('rotating field agrees with independently differentiated 4D metric', () => {
  const m = relief([
    { ...pin, y: 0.5, height: 0.08 },
    { ...pin, x: 1, y: -0.6, angle: -20 },
  ])
  const field = geometry(m.source).nodes[0].field,
    r = m.ray(0)
  for (const [i, s] of tidalHistory(field, m.velocity, travel, 96).entries()) {
    const p = r[i * 2]
    near(p.x, s.point[0], 1e-5)
    near(p.y, s.point[1], 1e-5)
    near(p.curvature, s.tides[0][1][1], 1e-5)
    near(p.j, s.maps[0][1][1], 2e-5)
  }
})
test('Gram data, signed determinants, degeneracy and type errors', () => {
  const src = example('gram')
  const val = (s, n) => geometry(s).nodes.find((a) => a.name === n).data
  assert.deepEqual(val(src, 'G'), [2, 3, 3, 6])
  assert.deepEqual(val(src, 'flatU'), [2, 1])
  near(val(src, 'areaSquared')[0], 3)
  near(val(src.replace('2,1,1,2', '1,0,0,-1'), 'areaSquared')[0], -1)
  near(val(src + '\nZ = gramdet(g,u,u)', 'Z')[0], 0)
  for (const v of ['flatU', 'tensor'])
    assert.throws(() => geometry(src + '\nZ = norm2(g,' + v + ')'))
})
test('Hessian and Laplacian agree with compositions and centered differences', () => {
  const p = compileFields(example('field-hessian'))
  assert.ok(p.checks.every((c) => c.pass))
  for (const id of ['H', 'L'])
    assert.ok(sampleField(p, id, [1, 2, 3], 0.001).errors.every((e) => e < 1e-6))
  assert.deepEqual(sampleField(p, 'L', [1, 2, 3], 0.01).values, [8])
  assert.throws(() => compileFields(example('field-hessian') + '\nbad = hessian(G)'))
})
