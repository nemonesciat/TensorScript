import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  covariantTaylor as run,
  covariantPlan,
  covariantSource,
} from '../src/fields/covariant-taylor.ts'
import { covariantExamples as cases } from '../src/covariant-examples.ts'
import { mathIR, readIR } from '../src/ir.ts'
const near = (a, b, eps = 1e-7) => assert.ok(Math.abs(a - b) < eps, a + ' vs ' + b)
test('latitude pullback rotates through t cos(theta), with distinct endpoint routes', () => {
  const r = run(cases[0].replace('order = 4', 'order = 6'))
  for (const s of r.samples) {
    near(s.returned[0], Math.cos(s.t / 2))
    near(s.returned[1], (Math.sin(s.t / 2) * 2) / Math.sqrt(3))
    near(s.chartError, 0)
  }
  near(r.coefficients[6][0], -1 / (64 * 720), 1e-12)
  assert.deepEqual(r.samples.at(-1).point, r.alternate.samples.at(-1).point)
  assert.ok(r.gap > 0.8)
  const angle =
    (Array.from({ length: 10000 }, (_, i) => {
      const s = (i + 0.5) / 10000
      return Math.cos(Math.PI / 3 + 4 * 0.45 * s * (1 - s))
    }).reduce((a, b) => a + b) *
      Math.PI) /
    10000
  near(r.alternate.samples.at(-1).returned[0], Math.cos(angle))
  assert.ok(r.samples.at(-1).error < run(cases[0]).samples.at(-1).error)
})
test('parallel vector, metric compatibility and identity endomorphism', () => {
  for (const i of [1, 2, 4]) {
    const r = run(cases[i] + '\ndetour = 0')
    for (const s of r.samples) {
      near(s.change, 0)
      near(s.error, 0)
    }
    for (const row of r.coefficients.slice(1)) for (const c of row) near(c, 0)
  }
  const cross = run(
    cases[2]
      .replace('1; 0; sin(x)^2', '2; x; 1+x^2')
      .replace('1; 0; 0; sin(x)^2', '2; x; x; 1+x^2') + '\ndetour = 0.2',
  )
  near(cross.gap, 0)
  for (const row of cross.alternate.coefficients.slice(1)) for (const c of row) near(c, 0)
})
test('lower slot signs, scalar acceleration, chart checks and IR', () => {
  const c = run(cases[3])
  near(c.samples.at(-1).returned[1], Math.sin(2))
  const scalar = run(
    cases[3]
      .replace('slots = d', 'slots = scalar')
      .replace('field = 1; 0', 'field = x')
      .replace('path = t;', 'path = t^2;'),
  )
  near(scalar.coefficients[2][0], 1)
  near(scalar.samples.at(-1).error, 0)
  cases.forEach((text, i) => {
    assert.equal(
      readFileSync('examples/covariant-taylor-' + (i + 1) + '.tsr', 'utf8')
        .trim()
        .replaceAll('\r', ''),
      text,
    )
    const plan = covariantPlan(text)
    assert.deepEqual(covariantPlan(covariantSource(plan)), plan)
    const ir = mathIR(text)
    assert.deepEqual(readIR(ir), ir)
    ir.range = 4
    assert.throws(() => readIR(ir))
  })
  for (const [a, b] of [
    ['pi/3', '0'],
    ['steps = 96', 'steps = 4'],
    ['slots = u', 'slots = dd'],
    ['sin(x)^2', '-1'],
    ['order = 4', 'order = 7'],
  ])
    assert.throws(() => run(cases[0].replace(a, b)))
})
