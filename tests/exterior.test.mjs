import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compileFields, patchSampler, fieldSource, fieldReport } from '../src/fields/calculus.ts'
const demo = readFileSync(new URL('../examples/stokes.tsr', import.meta.url), 'utf8')
test('exterior algebra, duality, and curl use ordered Euclidean axes', () => {
  const p = compileFields(demo)
  assert.deepEqual(p.nodes.find((n) => n.name === 'area').components, ['1', '0', '0'])
  assert.ok(p.checks.every((c) => c.pass))
  assert.deepEqual(patchSampler(p)([0, 0]), [0, 0, 2])
  const src = `chart C(x,y)
a = form1(x,y)
b = form1(0,1)
ab = wedge(a,b)
ba = wedge(b,a)
aa = wedge(a,a)
s = star(a)
ss = star(s)
neg = form1(-x,-y)
assert ss = neg
assert aa = zero`
  const q = compileFields(src)
  assert.deepEqual(
    q.nodes.slice(2, 4).map((n) => n.components[0]),
    ['x', '-x'],
  )
  assert.ok(q.checks.every((c) => c.pass))
  assert.throws(() => compileFields(src + '\nc = wedge(ab,b)'), /degree/)
  assert.throws(() => compileFields(src + '\nc = flat(b)'), /vector/)
  assert.throws(() => compileFields(src + '\nc = star(b,a)'), /arguments/)
})
test('orientation, vertical component and signed surface flux', () => {
  const run = (vertices, bend = 1) =>
    compileFields(`chart C(x,y,z)
a = form1(0,0,x)
b = d(a)
stokes a b (${bend},4; ${vertices})`).integral
  const f = run('0,0;1,0;1,1;0,1')
  const r = run('0,1;1,1;1,0;0,0')
  assert.equal(f.circulation, 1)
  assert.ok(Math.abs(f.surface - 1) < 1e-12 && Math.abs(r.surface + 1) < 1e-12)
  assert.equal(r.circulation, -1)
  assert.equal(run('0,0;1,0;1,1;0,1', 0).surface, 0)
  assert.throws(() => run('1,1;1,0'))
  assert.throws(() => run('1,1;1,0;0,0', Infinity))
  assert.throws(() => compileFields(demo.replace('12;', '25;')))
  assert.throws(() => compileFields(demo.replace('alpha beta (', 'alpha area (')))
})
test('independent quadratures converge to a known cubic circulation', () => {
  const run = (n) =>
    compileFields(demo.replace('-y,x,x*y', '0,x^3,0').replace('12;', n + ';')).integral
  const coarse = run(1),
    fine = run(20)
  assert.ok(Math.abs(fine.circulation - 4) < 1e-12)
  assert.ok(Math.abs(fine.surface - 4) < 0.01 && Math.abs(coarse.gap) > 1)
  assert.equal(fieldSource(fieldReport(demo)), demo)
})
