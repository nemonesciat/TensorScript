import { readFileSync } from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { geometry } from '../src/fields/geometry.ts'
import { geodesic, parallelLoop } from '../src/fields/manifold.ts'
import { jet } from '../src/fields/jets.ts'
const source = (id) => readFileSync('examples/metric-' + id + '.tsr', 'utf8')
const read = (id, point) =>
  Object.fromEntries(
    geometry(source(id), point ? { metric: 'g', point } : undefined).nodes.map((n) => [n.name, n]),
  )
const near = (x, y, e = 1e-10) => assert.ok(Math.abs(x - y) < e, x + ' vs ' + y)
test('flat polar chart has nonzero connection, zero curvature and a singular origin', () => {
  const a = read('polar')
  near(a.Gamma.data[3], -2)
  near(Math.hypot(...a.R.data), 0)
  assert.throws(() => read('polar', [0, 1]), /Singular/)
  assert.throws(() => geometry(source('polar') + '\nwrong = contract(Gamma,1,2)'), /not tensor/)
})
test('positive and negative scalar curvature, product metric and vacuum tidal field', () => {
  near(read('round').S.data[0], 2)
  near(read('hyperbolic').S.data[0], -2)
  const p = read('product')
  near(p.G.data[8], -1)
  near(Math.hypot(...p.W.data), 0)
  for (const r of [3, 6, 12]) {
    const { Ric, W, G } = read('schwarzschild', [r, 1.1, 0, 0])
    near(Math.hypot(...Ric.data, ...G.data), 0)
    near(Math.abs(W.data[51]), 2 / r ** 3)
  }
  assert.throws(() => read('schwarzschild', [2, 1, 0, 0]), /undefined/)
})
test('jets carry mixed second derivatives and reject domain and syntax errors', () => {
  const f = jet('x^2*y+sin(x*y)', ['x', 'y'], [0, 2])
  assert.deepEqual(f.d, [2, 0])
  assert.deepEqual(f.h, [4, 1, 1, 0])
  for (const bad of ['x^99', '1/x', 'f(x)', 'x+', 'x y'])
    assert.throws(() => jet(bad, ['x', 'y'], [0, 2]))
})
test('geodesic agrees with straight line and parallel transport detects loop curvature', () => {
  const { field } = read('polar').g
  const end = geodesic(field, [0, 0.5], [1, 0], 1).at(-1)
  near(end.point[0], Math.sqrt(5), 1e-8)
  near(end.point[1], Math.atan(0.5), 1e-8)
  near(end.speed2, 1, 1e-8)
  const flat = parallelLoop(field, [1, 0], 0.2).at(-1)
  near(flat.vector[0], 1, 1e-8)
  near(flat.vector[1], 0, 1e-8)
  const curved = parallelLoop(read('round').g.field, [1, 0], 0.2).at(-1)
  near(curved.parallel2, 1, 1e-8)
  assert.ok(Math.abs(curved.vector[1]) > 0.05)
})
test('polar overlap recovers the Hessian term of the connection and curvature', () => {
  const a = read('overlap')
  near(Math.hypot(...a.difference.data, ...a.residual.data), 0)
  a.Gamma.data.forEach((v, i) => near(v, a.viaGamma.data[i]))
  assert.throws(
    () => geometry(source('overlap').replace('r*cos(phi),r*sin(phi)', 'r,r')),
    /Singular chart/,
  )
})
test('nonlinear chart change transports nonzero curvature', () => {
  const a = geometry(`frame A(x,y) +
frame B(u,v) +
g = metric(A; 0.3,0; 4,0,0,sin(2*x)^2)
b = metric(B; 1,0; 1,0,0,sin(u)^2)
J = jacobian(g,B; 2*x,y)
D = connection(g)
R = riemann(D)
Q = transformRiemann(b,J)
res = sub(Q,R)`)
  near(Math.hypot(...a.nodes.at(-1).data), 0)
})
