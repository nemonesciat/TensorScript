import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { geometry } from '../src/fields/geometry.ts'
import { loopTransport, parallelPath } from '../src/fields/holonomy.ts'
const src = readFileSync('examples/mobius.tsr', 'utf8'),
  nodes = geometry(src).nodes
const g = nodes[0].field,
  tau = 2 * Math.PI
const close = (a, b, t = 2e-8) =>
  a.forEach((x, i) => assert.ok(Math.abs(x - b[i]) < t, x + ' vs ' + b[i]))
test('embedded Möbius centerline, seam and two laps', () => {
  const get = (n) => nodes.find((x) => x.name === n).data
  close(get('P'), [1, 0, 0, 1])
  close(get('once'), [0, -1])
  close(get('twice'), [0, 1])
  close(get('after'), [1, -0.5, -0.25, 2])
  close(get('back'), get('T'))
  const mid = parallelPath(g, Math.PI, 128).transport.data
  close(mid, [Math.cos(2), -Math.sin(2), Math.sin(2), Math.cos(2)])
})
test('flat cylinder and sphere latitude with independent analytic rotation', () => {
  const flat = { ...g, formulas: ['1', '0', '0', '1'] }
  close(loopTransport(flat, tau, 1, 32).once, [1, 0, 0, 1])
  const lat = Math.asin(0.25),
    c = Math.cos(lat)
  const sphere = { ...flat, point: [0, lat], formulas: ['cos(v)^2', '0', '0', '1'] }
  close(loopTransport(sphere, tau, 1, 128).once, [0, 1 / c, -c, 0])
  const a = parallelPath(sphere, tau, 16),
    b = parallelPath(sphere, tau, 32)
  assert.ok(b.drift < a.drift / 10)
})
test('reject incompatible metric jets, open paths and invalid counts', () => {
  for (const f of ['1+u', '2+sin(u)', '2+sin(u/2)^2*cos(u/2)^2*cos(u)'])
    assert.throws(
      () => loopTransport({ ...g, formulas: [f, '0', '0', '1'] }, Math.PI, 1, 64),
      /seam/,
    )
  assert.throws(() => loopTransport({ ...g, point: [0, 0.1] }, tau, -1, 64))
  for (const p of [
    [0, 1, 64],
    [tau, 0, 64],
    [tau, -1, 3],
    [tau, -1, 512, 0.5],
  ])
    assert.throws(() => loopTransport(g, ...p))
  assert.throws(() => geometry(src.replace('transport(g;', 'transport(T;')))
  assert.throws(() => geometry(src.replace('128,1)', '128,1,1)')))
})
