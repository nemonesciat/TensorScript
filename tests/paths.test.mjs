import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { geometry } from '../src/fields/geometry.ts'
import { along, loopReading, gaussian } from '../src/fields/paths.ts'
import { product2 } from '../src/fields/holonomy.ts'
const src = readFileSync('examples/path.tsr', 'utf8'),
  g = geometry(src).nodes[0].field
const points = src
  .split('P = along(g; 16; ')[1]
  .split(')')[0]
  .split('; ')
  .map((p) => p.split(',').map(Number))
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-8, x + ' vs ' + y)
test('sphere rectangle integrates sin latitude and shrinks to K=1', () => {
  for (const scale of [1, 0.5, 0.25, 0.125]) {
    const r = loopReading(
        along(
          g,
          points.map((p) => p.map((x) => x * scale)),
          16,
        ),
      ),
      h = 0.3 * scale
    near(r.angle, h * Math.sin(h))
    near(r.tangentArea, h * h)
    near(r.estimate, Math.sin(h) / h)
  }
  near(gaussian(g), 1)
  const reverse = loopReading(along(g, points.toReversed(), 16))
  near(reverse.angle, -0.3 * Math.sin(0.3))
  near(reverse.tangentArea, -0.09)
})
test('curved segments concatenate, invert and distinguish saddle from plane', () => {
  const path = [
    [0, 0],
    [0.1, 0.5],
    [0.3, -0.2],
    [0.4, 0.1],
    [0.25, 0.35],
    [0, 0.4],
    [0, 0],
  ]
  const run = (p) => along({ ...g, point: p[0] }, p, 64).transport.data
  const full = run(path),
    both = product2(run(path.slice(3)), run(path.slice(0, 4)))
  full.forEach((x, i) => near(x, both[i]))
  product2(full, run(path.toReversed())).forEach((x, i) => near(x, i % 3 === 0 ? 1 : 0))
  const saddle = { ...g, formulas: ['1+v^2', 'u*v', 'u*v', '1+u^2'] }
  near(gaussian(saddle), -1)
  assert.ok(loopReading(along(saddle, points, 24)).estimate < -0.8)
  near(loopReading(along({ ...g, formulas: ['1', '0', '0', '1'] }, path, 16)).estimate, 0)
})
test('invalid path, area and origin diagnostics', () => {
  assert.throws(() => along(g, points.slice(1), 8))
  assert.throws(() => along(g, points.slice(3), 8), /Start/)
  assert.throws(() => loopReading(along(g, points.slice(0, 4), 8)), /Close/)
  assert.throws(
    () =>
      loopReading(
        along(
          g,
          points.map(() => [0, 0]),
          8,
        ),
      ),
    /area/,
  )
  assert.throws(() => geometry(src.replace('loopK(P)', 'loopK(x)')))
})
