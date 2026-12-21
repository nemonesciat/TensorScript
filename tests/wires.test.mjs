import { readFileSync } from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { wirePlan, runWires, wireValues } from '../src/fields/wires.ts'
const demo = () => JSON.parse(readFileSync('examples/wires.json', 'utf8'))
test('ordered composition, fanout and replay after changing a leaf', () => {
  const p = demo(),
    [s, r, v] = p.inputs
  assert.deepEqual(wirePlan(s, r).args, ['R', 'S'])
  assert.deepEqual(wirePlan(v, r).args, ['R', 'v'])
  assert.deepEqual(runWires(p)[1].values, [-1, 0.5, 0])
  p.steps.reverse()
  s.values[1] = 2
  p.steps.push({ name: 'twice', op: 'add', args: ['out', 'out'] })
  assert.deepEqual(runWires(p)[2].values, [-2, 4, 0])
  assert.deepEqual(
    wireValues(
      'bind',
      Array.from({ length: 27 }, (_, i) => i),
      [0, 1, 0],
    ),
    [3, 4, 5, 12, 13, 14, 21, 22, 23],
  )
})
test('reject ill-typed, unknown, cyclic and ambiguous wiring', () => {
  for (const arg of ['missing', 'M', 'v']) {
    const p = demo()
    p.steps[0].args[0] = arg
    assert.throws(() => runWires(p))
  }
  const p = demo()
  p.steps[0].name = 'v'
  assert.throws(() => runWires(p))
  assert.throws(() => wirePlan({ kind: 'bilinear' }, { kind: 'map' }))
})
