import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { geometry } from '../src/fields/geometry.ts'
import { painted, paintScale, seam, boundary, edges, compose2 } from '../src/fields/atlas.ts'
import { jet } from '../src/fields/jets.ts'
const source = readFileSync('examples/atlas.tsr', 'utf8')
const A = { name: 'A', coordinates: ['u', 'v'], orientation: 1 },
  B = { ...A, name: 'B' }
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + ' vs ' + b)
test('the renderer and differentiable metric agree, including two flat jets on every edge', () => {
  const marks = [
    [0.1, -0.3, 0.6, -0.2],
    [0.7, 0.8, 0.8, 0.4],
    [0.2, 0.5, 0.25, 0.55],
    [-0.2, -0.8, 0.4, 0.5],
    [0, 0, 0.6, 0.05],
  ]
  const g = painted(A, [0, 0], marks)
  for (const p of [[0.1, 0.3], [-0.4, 0.15], ...edges.map((e) => boundary(e, 0.6))]) {
    const z = jet(g.formulas[0], A.coordinates, p)
    near(z.v, paintScale(p, marks) ** 2)
    if (p.some((x) => Math.abs(x) === 1)) {
      near(z.v, 1)
      ;[...z.d, ...z.h].forEach((x) => near(x, 0))
    }
  }
})
test('all 32 oriented joins invert and map outward to inward', () => {
  for (const e of edges)
    for (const f of edges)
      for (const sign of [1, -1]) {
        const p = boundary(e, 0.43),
          q = boundary(f, sign * 0.43)
        const J = seam(A, B, p, q, e, f, sign),
          K = seam(B, A, q, p, f, e, sign)
        compose2(K, J).data.forEach((x, i) => near(x, [1, 0, 0, 1][i]))
        const [a, b, c, d] = J.data,
          [x, y] = boundary(e, 0),
          n = boundary(f, 0)
        near(a * x + b * y, -n[0])
        near(c * x + d * y, -n[1])
      }
})
test('paint turns the vector and preserves the pairing and trace', () => {
  const run = (s) => Object.fromEntries(geometry(s).nodes.map((n) => [n.name, n.data]))
  const r = run(source),
    flat = run(source.replace('; 0,0.25,0.55,0.45', ''))
  near(flat.y[0], 0)
  near(flat.y[1], 1)
  assert.ok(Math.abs(r.y[0]) > 0.05)
  near(r.check[0], 0)
  near(r.U[0] + r.U[3], 3)
  const k = run(
    'frame A(u,v) +\ng = painted(A; 0,0; 0,0,0.5,0.3)\nC = connection(g)\nK = gaussian(g)',
  )
  near(k.K[0], 8.4 * Math.exp(-0.6))
})
test('reject mismatched endpoints, charts, corners, invalid brushes and exterior controls', () => {
  for (const [a, b] of [
    ['0,-1)', '0.2,-1)'],
    ['E,S,-1', 'N,S,1'],
    ['J,P', 'P,J'],
    ['0.55', '0.05'],
    ['0.4,0', '2,0'],
    ['painted(B; 0,-1)', 'metric(B; 0,-1; 1,0,0,1)'],
  ])
    assert.throws(() => geometry(source.replace(a, b)))
  assert.throws(() => boundary('E', 1))
})
