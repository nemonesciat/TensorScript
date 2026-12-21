import { readFileSync } from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { wireOperations, wirePlan, runWires, wireValues } from '../src/fields/wires.ts'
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

test('the operation catalogue agrees with all ordered runtime signatures', () => {
  const { format, operations } = wireOperations()
  assert.equal(format, 'tensorscript/wire-operations/1')
  assert.deepEqual(
    operations.map((o) => o.key),
    ['apply', 'compose', 'bind', 'add', 'plus', 'minus'],
  )
  const sizes = { map: 9, vector: 3, bilinear: 27 }
  for (const op of operations) {
    assert.equal(op.frame, 'euclidean3')
    assert.equal(op.evidence, 'numerical')
    assert.ok(op.displayName && op.description && op.example.startsWith(op.key + '('))
    for (const a of Object.keys(sizes))
      for (const b of Object.keys(sizes)) {
        const inputs = [a, b].map((kind, i) => ({
          name: 'v' + i,
          kind,
          values: Array(sizes[kind]).fill(1),
          frame: op.frame,
          bindAxis: kind === 'bilinear' ? 1 : undefined,
        }))
        const run = () =>
          runWires({
            format: 'tensorscript/wires/1',
            inputs,
            steps: [{ name: 'result', op: op.key, args: ['v0', 'v1'] }],
          })
        if (a === op.inputs[0] && b === op.inputs[1]) assert.equal(run()[0].kind, op.output)
        else assert.throws(run, /expects/)
      }
  }
  operations[0].inputs.reverse()
  assert.deepEqual(wireOperations().operations[0].inputs, ['map', 'vector'])
})
