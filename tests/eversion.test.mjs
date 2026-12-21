import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  eversionStage as stage,
  eversionProbe as probe,
  eversionPoint as point,
  topology,
} from '../src/fields/eversion.ts'
import { mathIR, readIR } from '../src/ir.ts'
const near = (a, b, tol = 1e-7) => assert.ok(Math.abs(a - b) < tol, a + ' vs ' + b)
const src = readFileSync('examples/eversion.tsr', 'utf8')
test('unit sphere to antipodal sphere, metric restored, material direction reversed', () => {
  const p = probe(stage(0), 30, 40, 2, -1),
    q = probe(stage(1), 30, 40, 2, -1)
  near(p.alignment, 1)
  near(q.alignment, -1)
  near(p.norm2, 5)
  near(q.norm2, 5)
  p.point.forEach((x, i) => near(x, -q.point[i]))
  p.vector.forEach((x, i) => near(x, -q.vector[i]))
  p.dyad.forEach((x, i) => near(x, q.dyad[i]))
})
test('four preimages meet at a regular crossing', () => {
  const z = topology(src)
  for (const [lon, lat] of [
    [90, 1],
    [-90, 1],
    [0, -1],
    [180, -1],
  ]) {
    const p = probe(stage(0.5), lon, lat * 24.469800520702194)
    p.point.forEach((x, i) => near(x, z.point[i]))
    assert.ok(p.det > 0)
  }
})
test('sampled Gram area agrees with wedge norm and seams close', () => {
  for (let i = 0; i <= 40; i++) {
    const s = stage(i / 40)
    for (const v of [-Math.PI / 2, 0, Math.PI / 2]) {
      point(s, 0, v).forEach((x, j) => near(x, point(s, v ? 2 : 2 * Math.PI, v)[j]))
    }
    for (let lon = -180; lon < 180; lon += 30)
      for (let lat = -85; lat < 90; lat += 10) {
        const { east: a, north: b, det } = probe(s, lon, lat)
        const cross = a.map(
          (_, k) => a[(k + 1) % 3] * b[(k + 2) % 3] - a[(k + 2) % 3] * b[(k + 1) % 3],
        )
        near(det, Math.hypot(...cross) ** 2, 1e-6)
        assert.ok(det > 1e-8)
      }
  }
  for (const t of [0.1, 0.2, 0.3, 0.5, 0.7, 0.8, 0.9])
    point(stage(t - 1e-10), 1, 0.4).forEach((x, i) => near(x, point(stage(t + 1e-10), 1, 0.4)[i]))
})
test('topology plan round trip and limits', () => {
  const ir = mathIR(src)
  assert.equal(ir.mode, 'topology')
  assert.deepEqual(readIR(ir), ir)
  ir.lon = 55
  assert.throws(() => readIR(ir))
  for (const bad of ['NaN', '-1', '2', ''])
    assert.throws(() => topology(src.replace('eversion(0.5)', 'eversion(' + bad + ')')))
  assert.throws(() => probe(stage(0), 0, 90))
})
