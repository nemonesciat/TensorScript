import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { geometry } from '../src/fields/geometry.ts'
const src = readFileSync('examples/shared.tsr', 'utf8')
const run = (s) => Object.fromEntries(geometry(s).nodes.map((n) => [n.name, n]))
test('synchronous transport responds to a neighbour only after a round', () => {
  const r = run(src),
    m = run(src.replaceAll('; 1,1', '; 1,0'))
  assert.deepEqual(r.a1.data, m.a1.data)
  assert.ok(Math.abs(r.a2.data[1] - m.a2.data[1]) > 0.001)
  assert.deepEqual(r.g2.events[0].state, r.g1.events[1].next)
  assert.deepEqual(r.g2.events[1].next, m.g2.events[0].next)
  assert.deepEqual(run(src.replace('ha,hb', 'hb,ha').replace('ka,kb', 'kb,ka')).g2, r.g2)
  assert.deepEqual(run(src.replace('ha,hb', 'hb,ha').replace('; 1,1', '; 0,1')).a2.data, m.a2.data)
})
test('reject duplicated or stale arrivals, unrelated resumes, malformed weights', () => {
  for (const [a, b] of [
    ['ha,hb', 'ha,ha'],
    ['ka,kb', 'ka,hb'],
    ['ha,g1', 'a0,g1'],
    ['; 1,1', '; 1,2'],
    ['; 1,1', '; 1'],
  ])
    assert.throws(() => run(src.replace(a, b)))
})
test('steering changes subsequent positions and respects the chart', () => {
  const r = run(src),
    m = run(src.replaceAll('; 1,1', '; 1,0'))
  assert.notDeepEqual(r.la.site.point, m.la.site.point)
  assert.ok(r.la.site.point.every((x) => Math.abs(x) <= 1))
  assert.throws(() => run(src.replace('0.2,48', '0.6,48')))
  assert.deepEqual(run(src.replace('0.2,48', '0,48')).la.site.point, r.a2.site.point)
})
