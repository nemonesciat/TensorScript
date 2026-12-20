import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { mathIR, readIR } from '../src/ir.ts'
for (const [path, mode] of [
  ['ricci.tsr', 'tensor'],
  ['field-flow.tsr', 'field'],
  ['liveLoop.live', 'live'],
]) {
  test('Math IR replay ' + mode, () => {
    const graph = mathIR(readFileSync('examples/' + path, 'utf8'), mode)
    const raw = JSON.parse(JSON.stringify(graph))
    assert.deepEqual(readIR(raw), graph)
    if (mode === 'live') assert.equal(raw.nodes[1].inputs[1].kind, 'previous')
    raw.nodes[0].op = 'fake'
    assert.throws(() => readIR(raw), /disagrees/)
  })
}
