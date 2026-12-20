import test from 'node:test'
import assert from 'node:assert/strict'
import { geometry } from '../src/fields/geometry.ts'
import { surfaceSample, graphJets } from '../src/fields/sculpt.ts'
import { readFileSync } from 'node:fs'
const source = readFileSync('examples/sculpt.tsr', 'utf8')
const run = (src) => Object.fromEntries(geometry(src).nodes.map((n) => [n.name, n.data]))
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + ' vs ' + b)
test('analytic dome and opposite upward-normal signs', () => {
  for (const k of [0, 1, -1]) {
    const r = run(source.replaceAll('0.25', String(k / 4)))
    near(r.K[0], 2.25 * k * k)
    near(r.H[0], -1.5 * k)
    near(r.z[0], k / 4)
  }
})
test('Gauss equation and Weingarten trace off center on asymmetric graphs', () => {
  const h = Array.from({ length: 25 }, (_, i) => Math.sin(i * 0.84))
  for (const point of [
    [0, 0],
    [0.27, -0.37],
    [-0.7, 0.51],
    [1, -0.5],
  ]) {
    const { K, H } = surfaceSample(h, point)
    const r = run(
      source.replace('0,0;', point + ';').replace(Array(25).fill(0.25).join(','), h.join(',')),
    )
    const [a, b, c, d] = r.S
    near(K, a * d - b * c)
    near(K, r.K[0])
    near(H, (a + d) / 2)
  }
})
test('flat metric jets on the rim and typed transport through a mixed seam', () => {
  const h = Array(25).fill(0.25)
  for (const [i, j] of graphJets(h, [0.3, -1]).entries()) {
    near(j.v, i % 3 === 0 ? 1 : 0)
    ;[...j.d, ...j.h].forEach((x) => near(x, 0))
  }
  const r = run(
    source +
      '\nframe D(u,v) +\nd = painted(D; -1,0)\nP = along(g; 96; 0,0; .3,0; .7,0; 1,0)\nJ = stitch(P,d; E,W,1)\nM = compose2(J,P)',
  )
  near(r.M[0], 1)
  near(r.M[3], 1)
})
test('reject malformed nets and paths outside the chart', () => {
  assert.throws(() => run(source.replace('0.25,', '')))
  assert.throws(() => run(source.replace('0.25', '4')))
  assert.throws(() => run(source + '\nP = along(g; 8; 0,0; 0,0; 2,0; 1,0)'))
  assert.throws(() => run('frame A(u,v) +\ng = painted(A; 0,0)\nH = meanCurvature(g)'))
})
