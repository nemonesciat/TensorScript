import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { geometry } from '../src/fields/geometry.ts'
const source = readFileSync('examples/typed-slots.tsr', 'utf8')
test('metric round trip, oblique projection and units', () => {
  const results = Object.fromEntries(geometry(source).nodes.map((n) => [n.name, n]))
  assert.ok(Math.hypot(...results.residual.data) < 1e-12)
  assert.equal(results.M.slots[0].dual, false)
  assert.equal(results.trace.unit, 'Pa')
  assert.ok(Math.abs(results.trace.data[0] - 2.8) < 1e-12)
  assert.deepEqual(results.across.data, [-2, 4])
})
test('diagnose incompatible metric, units, variance, spaces and null lines', () => {
  for (const [s, message] of [
    [source.replace('2,1,1,3', '1,1,1,1'), /Singular/],
    [source.replace('2,1,1,3', '1,0,0,-1').replace('1; 1,0', '1; 1,1'), /Null/],
    [source.replace('contract(M', 'contract(A'), /variance/],
    [source + '\nwrong = add(x,u)', /units/],
    ['frame W(u,v) -\n' + source.replace('V* V*', 'W* V*'), /another space/],
    [source.replace('2,1,1,3', '1,0,1,1'), /symmetric/],
  ])
    assert.throws(() => geometry(s), message)
})
