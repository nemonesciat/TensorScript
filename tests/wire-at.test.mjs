import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { geometry } from '../src/fields/geometry.ts'
const src = readFileSync('examples/living-atlas.tsr', 'utf8')
test('wire samples agree with endpoint transport and remain executable', () => {
  const nodes = geometry(src + 'end = vertex3(gB; 0,0; pass; upper; 48)\n').nodes
  const [mid, arrival, end] = nodes.slice(-3)
  assert.ok(Math.abs(mid.site.point[0] - 0.2) < 1e-12)
  assert.equal(mid.site.point[1], 0.2)
  assert.ok(Math.abs(Math.hypot(...mid.data) - 1) < 1e-6)
  assert.deepEqual(arrival.data, end.data)
})
test('wire probes preserve mixed slots and units', () => {
  const r = geometry(
    src +
      'T = sheetAt(gA; 0,0; 2u 2d 3d; Pa; 3=3,4=2)\nstart = wireAt(T; .2,.5; 0,24)\nlast = wireAt(T; .2,.5; 24,24)\ncheck = vertex3(gA; .2,.5; pass; T; 24)',
  ).nodes
  assert.deepEqual(r.at(-4).data, r.at(-3).data)
  assert.deepEqual(r.at(-2).data, r.at(-1).data)
  assert.equal(r.at(-2).unit, 'Pa')
})
test('reject out-of-domain and malformed samples', () => {
  for (const arg of [
    'seed; 1.1,0; 1,24',
    'gA; 0,0; 1,24',
    'seed; 0,0; 25,24',
    'seed; 0,0; 1.5,24',
    'seed; 0,0; 0,2',
  ])
    assert.throws(() => geometry(src + 'bad = wireAt(' + arg + ')'))
})
