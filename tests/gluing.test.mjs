import { test } from 'node:test'
import assert from 'node:assert/strict'
import { gluingExamples as demos } from '../src/gluing-examples.ts'
import {
  reduceField,
  glueFields,
  gluingProbe,
  gluingSource,
  resolvedField,
} from '../src/fields/gluing.ts'
import { mathIR, readIR } from '../src/ir.ts'
test('agreement at a point fails over an open region', () => {
  const r = glueFields(demos[0])
  assert.deepEqual(gluingProbe(r.plan, [0, 0]).gaps, [0, 0, 0])
  assert.equal(r.status, 'conflict')
  assert.equal(resolvedField(r, [0, 0]), null)
  assert.ok(r.pairs[1].maximum > 0)
  assert.equal(r.pairs[1].difference[0][2], -2)
})
test('integer reduction certifies equivalent restrictions', () => {
  const r = glueFields(demos[1])
  assert.equal(r.status, 'compatible')
  assert.deepEqual(reduceField('RH:1'), reduceField('R:1,0,-1 RP:-1'))
  assert.deepEqual(resolvedField(r, [0, 0]), [1, -0, 0, 2])
  assert.equal(resolvedField(r, [Math.PI, 0]), null)
})
test('thin overlap with no sample still conflicts, separated disks glue', () => {
  const src = demos[0]
    .replace('-1,-0.35', '-1,0')
    .replace('1,-0.35', '1,0')
    .replace('0,0.85', '3.14,0')
    .replace('80', '12')
  const r = glueFields(src.replace('1.65', '1.000001'))
  assert.equal(r.pairs[1].samples, 0)
  assert.equal(r.status, 'conflict')
  assert.equal(glueFields(src.replace('1.65', '1')).status, 'unresolved')
  assert.equal(glueFields(src.replace('1.65', '.1')).status, 'compatible')
})
test('periodic blend is single valued and weights sum to one', () => {
  const r = glueFields(demos[2])
  assert.equal(r.status, 'conflict')
  const a = resolvedField(r, [Math.PI, 0.5]),
    b = resolvedField(r, [-Math.PI, 0.5])
  assert.ok(a.every((x, i) => Math.abs(x - b[i]) < 1e-12))
  const p = gluingProbe(r.plan, [Math.PI, 0.5])
  assert.ok(Math.abs(p.weights.reduce((a, b) => a + b) - 1) < 1e-12)
})
test('IR replay, limits and grammar', () => {
  for (const s of demos) {
    assert.equal(gluingSource(glueFields(s).plan), s)
    const ir = mathIR(s)
    assert.deepEqual(readIR(ir), ir)
    ir.resolution = 'oops'
    assert.throws(() => readIR(ir))
  }
  for (const term of ['I:1 I:1', 'P:2.3', 'R:1,', 'X:2', 'RH:1000001'])
    assert.throws(() => reduceField(term))
})
