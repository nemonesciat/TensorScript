import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  neighborhood,
  neighborhoodPlan,
  neighborhoodSource,
  exponential,
  logarithm,
  normalMetric,
  predict,
} from '../src/fields/neighborhood.ts'
import { neighborhoodExamples as demos } from '../src/neighborhood-examples.ts'
import { mathIR, readIR } from '../src/ir.ts'
const near = (a, b, t = 1e-7) => assert.ok(Math.abs(a - b) < t, a + ' vs ' + b)
const small = (s) => s.replace('rays = 32', 'rays = 8')
test('space forms and antipodal singularity', () => {
  const sphere = neighborhood(demos[0]),
    disk = neighborhood(demos[1])
  near(sphere.fan[0].focus, Math.PI)
  near(sphere.circles[40].length, 0)
  assert.equal(logarithm(sphere.plan, [-1, 0, 0]), null)
  near(sphere.fan[2].coefficients[7], -1 / 5040)
  near(disk.circles.at(-1).length, 2 * Math.PI * Math.sinh(2.5))
  const m = normalMetric(0.4, Math.PI, 0)
  near(m[0] * m[3] - m[1] ** 2, 0)
  for (const s of demos.slice(0, 5)) {
    const p = neighborhoodPlan(s.replace('center = 0,0', 'center = .2,-.1'))
    const log = logarithm(p, exponential(p, [0.24, -0.31]))
    near(log[0], 0.24)
    near(log[1], -0.31)
  }
})
test('custom sphere reproduces intrinsic separation and jet in every direction', () => {
  const r = neighborhood(
    small(demos[2])
      .replace('1; 0; 1', '1; 0; sin(x)^2')
      .replace('center = 0,0', 'center = 1,0')
      .replace('radius = 1.5', 'radius = 0.6'),
  )
  for (const a of r.fan) {
    near(a.samples.at(-1).j, Math.sin(0.6))
    near(a.coefficients[3], -1 / 6)
    near(a.coefficients[7], -1 / 5040)
  }
})
test('one curvature value and one finite jet both miss geometry', () => {
  const q = neighborhood(small(demos[3])).fan[2]
  near(q.curvature[0], 0)
  near(q.coefficients[5], 0.3)
  near(predict(q.coefficients, 0.5, 3), 0.5)
  const h = neighborhood(small(demos[6]))
  for (const a of h.fan) near(predict(a.coefficients, 1.1, 7), 1.1)
  assert.ok(h.circles.at(-1).maxError > 0.01)
})
test('metric jets with off-diagonal terms agree with numerical rays', () => {
  for (const s of demos.slice(4, 6)) {
    const p = neighborhoodPlan(small(s))
    p.center = [0.15, -0.1]
    p.radius = 0.1
    p.order = 7
    const run = neighborhood(neighborhoodSource(p))
    for (const ray of run.fan) {
      near(ray.curvature[0], ray.samples[0].K)
      near(predict(ray.coefficients, 0.1, 7), ray.samples.at(-1).j, 1e-6)
    }
  }
})
test('replayable source and validation', () => {
  demos.forEach((s, i) => {
    assert.equal(
      readFileSync('examples/neighborhood-' + (i + 1) + '.tsr', 'utf8')
        .trim()
        .replaceAll('\\r', ''),
      s,
    )
    const ir = mathIR(s)
    assert.deepEqual(readIR(ir), ir)
    ir.rays = 1
    assert.throws(() => readIR(ir))
  })
  for (const s of ['1;0;-1', '1;1;1', 'oops'])
    assert.throws(() => neighborhood(demos[0].replace('sphere', s)))
  assert.throws(() => neighborhoodPlan(demos[1].replace('0,0', '1,0')))
})
