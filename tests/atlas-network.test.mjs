import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { geometry } from '../src/fields/geometry.ts'
const src = readFileSync('examples/atlas-network.tsr', 'utf8')
const flat = src.replace('; 0,0.3,0.56,0.47', '')
test('paint changes arrivals while both paths use the same rotated seam', () => {
  const r = geometry(flat).nodes
  assert.equal(r.at(-1).data[0], 0)
  assert.deepEqual(r[3].site.point, [-0.4, -1])
  assert.equal(r[3].data[1], 1)
  assert.ok(geometry(src).nodes.at(-1).data[0] > 0.01)
})
test('edge crossings check coordinates and reciprocal gluing', () => {
  for (const line of ['E,W,-1,0', 'E,S,1,0', 'N,S,-1,0', 'X,W,1,0', 'N,E,1,1', 'N,E,0,0'])
    assert.throws(() => geometry(src.replace('E,S,-1,-0.4', line)))
  assert.throws(() => geometry(src.replace('painted(B; 0,0)', 'metric(B; 0,0; 1,0,0,1)')))
})
test('reverse across a painted edge recovers a mixed sheet', () => {
  const r = geometry(
    src.split('seed =')[0] +
      [
        'T = sheetAt(gA; -.2,.3; 2u 2d 2u; Pa; 2=3,8=-1)',
        'out = crossEdge(T; gB; E,S,-1,.4; 96)',
        'back = crossEdge(out; gA; S,E,-1,-.4; 96)',
        'end = vertex3(gA; -.2,.3; pass; back; 96)',
      ].join('\n'),
  ).nodes
  r.at(-1).data.forEach((x, i) => assert.ok(Math.abs(x - r[2].data[i]) < 1e-7))
})
