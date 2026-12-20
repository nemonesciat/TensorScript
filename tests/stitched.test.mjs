import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { geometry } from '../src/fields/geometry.ts'
const source = readFileSync('examples/stitched.tsr', 'utf8')
const run = (s) => Object.fromEntries(geometry(s).nodes.map((n) => [n.name, n]))
test('seam changes components and preserves metric, trace, unit and pairing', () => {
  const x = run(source)
  assert.deepEqual(x.y.data, [2, -1])
  assert.deepEqual(x.b.data, [3.5, -4])
  assert.equal(x.after.data[0], 11)
  assert.equal(x.U.unit, 'Pa')
  assert.equal(x.U.data[0] + x.U.data[3], 5)
  for (const n of [x.error, x.mismatch]) assert.ok(n.data.every((t) => t === 0))
  assert.deepEqual(x.U.inputs, ['T', 'J'])
})
test('rank three slots transform independently and compose across frames', () => {
  const p = run(
    source +
      `
frame C(i,j) +
K = jacobian(gB,C; s,r)
L = jacobian(gA,C; u-1-v,2*(u-1))
R = tensor(A A* A; m; 1,0,0,0,0,0,0,0)
S = reframe(R,J)
P = reframe(S,K)
Q = reframe(R,L)`,
  )
  assert.deepEqual(p.S.data, [2, 1, 0, 0, 1, 0.5, 0, 0])
  assert.deepEqual(p.P.data, p.Q.data)
})
test('mismatched frames, nonmaps, singular data and connections fail', () => {
  for (const expr of [
    'reframe(y,J)',
    'reframe(a,gA)',
    'unframe(a,J)',
    'pair(b,x)',
    'pair(x,a)',
    'reframe(T,T)',
    'pair(T,a)',
  ])
    assert.throws(() => run(source + '\nwrong = ' + expr))
  assert.throws(() => run(source + '\nzero = sub(J,J)\nfailed = reframe(x,zero)'), /Singular/)
  assert.throws(() => run(source + '\nG = connection(gA)\nfailed = reframe(G,J)'), /Connection/)
})
