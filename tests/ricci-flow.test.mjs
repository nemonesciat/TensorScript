import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { geometry } from '../src/fields/geometry.ts'
const source = readFileSync(new URL('../examples/ricci-flow.tsr', import.meta.url), 'utf8')
function evaluate(code) {
  return Object.fromEntries(geometry(code).nodes.map((n) => [n.name, n.data]))
}
function near(values, expected) {
  assert.equal(values.length, expected.length)
  values.forEach((v, i) =>
    assert.ok(Math.abs(v - expected[i]) < 1e-12, `entry ${i}: ${v} vs ${expected[i]}`),
  )
}
test('round flow models distinguish axial and spherical Ricci directions', () => {
  const a = evaluate(source)
  near(a.mixed, [1 / 6, 0, 0, 0, 1 / 6, 0, 0, 0, 0])
  near(a.raised, [1 / 3, 0, 0, 0, 1 / 3, 0, 0, 0, 1 / 3])
  near(a.scalarNow, [1 / 3])
  near(a.sphereScalar, [1])
  near(a.neckResidual, Array(9).fill(0))
  near(a.sphereResidual, Array(9).fill(0))
})
test('incorrect radial velocity leaves a visible residual', () => {
  const a = evaluate(source.replace('; 2,0,0,0,2*sin', '; 3,0,0,0,2*sin'))
  near(a.sphereResidual, [1, 0, 0, 0, 0, 0, 0, 0, 0])
})
