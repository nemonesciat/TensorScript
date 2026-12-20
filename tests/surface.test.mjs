import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compileFields, filmSampler, fieldReport, fieldSource } from '../src/fields/calculus.ts'
const source = readFileSync('examples/film.tsr', 'utf8')
const run = (body) => compileFields(source.replace(/disk,.*\)/, body + ')'))
const close = (x, y, t = 1e-10) => assert.ok(Math.abs(x - y) < t, x + ' vs ' + y)
test('hemisphere-like cap with fixed unit rim converges independently', () => {
  const a = compileFields(source).film,
    b = compileFields(source.replace('16', '32')).film
  close(a.circulation, 2 * Math.PI)
  close(b.area, (Math.PI * (5 * Math.sqrt(5) - 1)) / 6, 0.002)
  close(a.gap / b.gap, 4)
  close(run('disk,8,-1;u;v;0;0').film.surface, -2 * Math.PI)
  assert.equal(fieldSource(JSON.parse(JSON.stringify(fieldReport(source)))), source)
})
test('tilted square and skew coordinates give oriented pullbacks and metric star', () => {
  const p = run('square,8,1;u+v;v;u;0'),
    s = filmSampler(p)(1, 0)
  close(p.film.area, 4 * Math.sqrt(3))
  close(p.film.surface, 8)
  close(p.film.gap, 0)
  assert.deepEqual(s.metric, [2, 1, 1, 2])
  assert.deepEqual(s.pull, [0, 2])
  close(s.star[0], -4 / Math.sqrt(3))
  close(s.star[1], -2 / Math.sqrt(3))
  const r = run('square,8,-1;u+v;v;u;x')
  close(r.film.circulation, -8)
  close(filmSampler(r)(1, 0).area, s.area * Math.exp(2))
  close(filmSampler(r)(1, 0).star[0], -s.star[0])
})
test('malformed domains, singularities and unrelated forms fail', () => {
  for (const body of [
    'disk,3,1;u;u;0;0',
    'disk,3,1;u;v;1/u;0',
    'disk,33,1;u;v;0;0',
    'square,4,0;u;v;0;0',
    'disk,4,1;u;v;0;500',
  ])
    assert.throws(() => run(body))
  assert.throws(() => compileFields(source.replace('d(alpha)', 'form2(1,0,0)')))
})
