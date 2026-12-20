import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { geometry } from '../src/fields/geometry.ts'
const src = readFileSync('examples/ribbon.tsr', 'utf8')
test('two charts, one twist, rank four and component units', () => {
  const r = Object.fromEntries(geometry(src).nodes.map((n) => [n.name, n]))
  assert.deepEqual(r.back.data.slice(0, 2), [3, -2])
  assert.deepEqual(r.readout.data, [4])
  assert.equal(r.readout.unit, 'Pa')
  assert.equal(geometry(src.replace('1,0,0,-1', '1,0,0,1')).nodes.at(-1).data[0], 0)
})
test('mixed ranks and unchanged spectator axes', () => {
  const r = geometry(
    src.split('T =')[0] +
      [
        'T = sheetAt(g; 0,0; 2d 2u 2d 2u 2d 2u 2u 3d; 1; 3=7,6=2)',
        'R = seamAt(h; 1,0; T; 1,0,0,-1)',
        'S = seamAt(g; 0,0; R; 1,0,0,-1)',
        'U = vertex3(g; 1,0; traceAxes; S,1,2)',
      ].join('\n'),
  ).nodes
  assert.equal(r.at(-3).data[5], -2)
  assert.equal(r.at(-3).data[2], 7)
  assert.deepEqual(r.at(-2).data, r.at(-4).data)
  assert.equal(r.at(-1).slots.length, 6)
})
test('reject invalid seams, wrong dimensions, incompatible units and unlocated arguments', () => {
  for (const s of [
    src.replace('1,0,0,-1', '2,0,0,1'),
    src.replace('1=3', '17=3'),
    src.replace('exitA;', 'g;'),
    src.replace('T,back', 'T,exitB'),
    src.replace('T,back', 'T,1'),
    src.replace('T,back', 'T,back,back'),
  ])
    assert.throws(() => geometry(s))
})
