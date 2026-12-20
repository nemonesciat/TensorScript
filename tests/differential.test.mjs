import { readFileSync } from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { geometry } from '../src/fields/geometry.ts'
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-10, x + ' vs ' + y)
const read = (s, point) =>
  Object.fromEntries(
    geometry(s, point ? { metric: 'g', point } : undefined).nodes.map((n) => [n.name, n]),
  )
test('sphere height has Hessian −fg and Laplacian −2f', () => {
  for (const t of [0.2, 1.2, 2.5]) {
    const a = read(readFileSync('examples/metric-calculus.tsr', 'utf8'), [t, 0.7])
    a.H.data.forEach((v, i) => near(v, -Math.cos(t) * a.g.data[i]))
    near(a.L.data[0], -2 * Math.cos(t))
    near(a.source.data[0], 2 * Math.cos(t))
    near(a.check.data[0], 0)
    a.difference.data.forEach((x) => near(x, 0))
    assert.deepEqual(
      a.df.slots.map((s) => s.dual),
      [true],
    )
    assert.deepEqual(
      a.V.slots.map((s) => s.dual),
      [false],
    )
  }
})
test('radial Laplacian agrees across charts', () => {
  for (const [coords, g, f] of [
    ['x,y', '1,0,0,1', 'x^2+y^2'],
    ['r,a', '1,0,0,r^2', 'r^2'],
  ]) {
    const a = read(
      'frame P(' +
        coords +
        ') +\ng = metric(P; 2,0; ' +
        g +
        ')\nf = scalarfield(g; ' +
        f +
        ')\nL = laplaceBeltrami(f)',
    )
    near(a.L.data[0], 4)
  }
})
test('mixed partials contribute twice, signature is retained', () => {
  const sample = (g, f) =>
    read(
      'frame V(x,y) +\ng = metric(V; ' +
        g +
        ')\nf = scalarfield(g; ' +
        f +
        ')\nL = laplaceBeltrami(f)',
    ).L.data[0]
  near(sample('2,1,1,2', 'x*y'), -2 / 3)
  near(sample('1,0,0,-1', 'y^2'), -2)
})
test('reject samples without derivatives and malformed fields', () => {
  const s = 'frame P(x,y) +\ng = metric(P; 1,0,0,1)\nu = tensor(P; 1; 1,2)\n'
  for (const expr of [
    'grad(u)',
    'div(u)',
    'scalarfield(u; x)',
    'vectorfield(g; x)',
    'scalarfield(g; 1/x)',
  ])
    assert.throws(() => geometry(s + 'a = ' + expr), /Line 4/)
})
