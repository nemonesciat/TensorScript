import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { geometry } from '../src/fields/geometry.ts'
const src = readFileSync('examples/diagram.tsr', 'utf8').trim()
const base = src.split('\n').slice(0, 2).join('\n') + '\n'
const read = (s) => Object.fromEntries(geometry(s).nodes.map((n) => [n.name, n.data]))
const near = (x, y, tol = 1e-7) => assert.ok(Math.abs(x - y) < tol, x + ' vs ' + y)
test('diamond transport agrees with analytic connection integrals', () => {
  for (const [f, q] of [
    ['1', 0],
    ['cos(v)^2', Math.cos(0.55) - 1],
    ['((exp(v)+exp(-v))/2)^2', Math.cosh(0.55) - 1],
  ]) {
    const r = read(src.replace('cos(v)^2', f))
    near(r.gap[1], 2 * Math.sin((1.3 * q) / 0.55))
    near(r.gap[0], 0)
    near(r.size[0], Math.abs(r.gap[1]))
  }
})
test('transport preserves pairing, conjugates maps and fixes the third direction', () => {
  const r = read(
    base +
      [
        'x = vertex3(g; -.6,.4; vector; 1,2,3)',
        'a = vertex3(g; -.6,.4; covector; 2,3,4)',
        'A = vertex3(g; -.6,.4; matrix; 1,2,0,0,1,1,0,0,1)',
        'z = vertex3(g; .7,.6; pair; a,x)',
        'y = vertex3(g; .7,.6; apply; A,x)',
        'back = vertex3(g; -.6,.4; pass; y)',
        'I = vertex3(g; .7,.6; inverse; A)',
        'P = vertex3(g; .7,.6; compose; I,A)',
        't = vertex3(g; .7,.6; trace; P)',
      ].join('\n'),
  )
  near(r.z[0], 20)
  near(r.t[0], 3)
  r.back.forEach((x, i) => near(x, [5, 5, 3][i]))
})
test('ports, sites, metric domains and work limits are checked', () => {
  for (const text of [
    src.replace('norm; gap', 'trace; gap'),
    src.replace('norm; gap', 'norm; gap; 1'),
    src.replace('norm; gap', 'norm; g'),
    src.replace('cos(v)^2', '-1'),
    src.replace('vector;', 'constructor;'),
    src
      .replace('north =', 'h = metric(Base; 0,0; 1,0,0,1)\nnorth =')
      .replace('0.55; scale; 1', '0.55; scale; 1')
      .replace('vertex3(g; 0,0.55', 'vertex3(h; 0,0.55'),
    src +
      '\n' +
      Array.from({ length: 33 }, (_, i) => 'v' + i + ' = vertex3(g; 0,0; pass; seed; 128)').join(
        '\n',
      ),
  ])
    assert.throws(() => geometry(text))
})
