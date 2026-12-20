import { test } from 'node:test'
import assert from 'node:assert/strict'
import { relief, travel } from '../src/fields/relief.ts'
import { geometry } from '../src/fields/geometry.ts'
import { tidalHistory } from '../src/fields/tides.ts'
const close = (a, b, eps = 2e-5) => assert.ok(Math.abs(a - b) < eps, a + ' vs ' + b)
const hill = { x: 0, y: 0, width: 1, height: 0.3 }
test('flat rays, curvature sign change and reflection symmetry', () => {
  const a = relief([]).ray(1).at(-1)
  close(a.x, 3.2)
  close(a.y, 1)
  close(a.j, 1)
  const g = relief([hill])
  close(g.sample(0, 0).curvature, 1.2 * Math.exp(-0.6))
  close(g.sample(1, 0).curvature, 0)
  assert.ok(g.sample(2, 0).curvature < 0)
  const upper = g.ray(0.6).at(-1),
    lower = g.ray(-0.6).at(-1)
  close(upper.y, -lower.y)
  close(upper.j, lower.j)
  assert.ok(upper.angle < 0)
  assert.throws(() => relief(Array(4).fill(hill)))
})
test('exported 4D metric independently reproduces the fast ray, curvature and cloud', () => {
  const a = relief([
    { ...hill, y: 0.4 },
    { ...hill, x: -1, y: -0.75, height: -0.17, width: 0.65 },
    { ...hill, x: 1.2, height: 0.14 },
  ])
  const field = geometry(a.source).nodes[0].field
  const fast = a.ray(0)
  for (const [i, f] of tidalHistory(field, a.velocity, travel, 96).entries()) {
    const p = fast[2 * i]
    close(p.x, f.point[0])
    close(p.y, f.point[1])
    close(p.curvature, f.tides[0][1][1])
    close(p.j, f.maps[0][1][1])
    close(f.maps[0][0][0], 1)
    close(f.maps[0][2][2], 1)
  }
})
