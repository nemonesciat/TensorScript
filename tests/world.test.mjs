import { worldSample, worldResults } from '../src/fields/world.ts'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
test('world observations preserve inputs and ignore display transforms', () => {
  const data = JSON.parse(readFileSync('examples/world.json', 'utf8'))
  const original = structuredClone(data)
  const r = worldResults(data)
  assert.deepEqual(
    r.map((x) => x.output),
    [
      [0.5, 1, 0],
      [0, 1, 0],
    ],
  )
  r[0].matrix[0] = 50
  assert.deepEqual(data, original)
  assert.deepEqual(worldSample({ ...data.objects[0], scale: 4 }, data.input), worldResults(data)[0])
})
test('fixing the first bilinear input selects the correct row in each slice', () => {
  const t = {
    name: 'T',
    kind: 'bilinear',
    frame: 'euclidean3',
    values: Array.from({ length: 27 }, (_, i) => i),
    bindAxis: 2,
  }
  assert.deepEqual(worldSample(t, [1, 0, 2]).output, [13, 40, 67])
  for (const change of [
    { kind: 'sheet' },
    { frame: 'components' },
    { bindAxis: 0 },
    { values: [NaN] },
  ])
    assert.throws(() => worldSample({ ...t, ...change }, [1, 2, 3]))
  assert.throws(() => worldSample(t, [1, 2]))
  assert.throws(() =>
    worldResults({ format: 'tensorscript/world/1', objects: Array(25).fill(t), input: [1, 0, 0] }),
  )
})
