import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  geometryIR,
  readGeometryIR,
  requirePort,
  linkDisks,
  sampleSection,
} from '../src/fields/ports.ts'
import { atlasExamples as a } from '../src/atlas-examples.ts'
import { gluingExamples as g } from '../src/gluing-examples.ts'
import { mathIR, readIR } from '../src/ir.ts'
test('both directions preserve local definitions and replay as ordinary IR', () => {
  const s = a[0].replace('1.65', '1.8')
  const result = linkDisks(s, g[0])
  assert.equal(
    result,
    g[0].replace('0,0.85', '0.1,0.9').replace('1.65', '1.8').replace('C = 1,-0.35', 'C = 1,-0.4'),
  )
  assert.equal(linkDisks(result, a[0]), s)
  assert.deepEqual(readIR(mathIR(result)), mathIR(result))
  assert.throws(() => linkDisks(a[1], g[0]), /surface/)
})
test('point provenance, axes and named types are checked', () => {
  const obj = geometryIR(g[1])
  assert.deepEqual(readGeometryIR(JSON.parse(JSON.stringify(obj))), obj)
  const t = sampleSection(g[1], [0, 0]).type
  assert.throws(() => requirePort('field', obj.ports.restrictions, t), /Define a field/)
  assert.throws(() => requirePort('tensor', t, { ...t, space: 'V' }), /space/)
  assert.throws(() => requirePort('tensor', t, { ...t, point: [0, 1] }), /point/)
  assert.throws(() => requirePort('tensor', t, geometryIR(a[0]).ports.tensor), /basis/)
  assert.throws(() => sampleSection(g[0], [0, 0]))
  obj.ports.grid.axes[0].size = 4
  assert.throws(() => readGeometryIR(obj))
})
