import assert from 'node:assert/strict'
import test from 'node:test'
import { live } from '../src/live.ts'
import { labs, liveExamples } from '../src/fields/live.ts'
import { frozenCloud } from '../src/fields/tides.ts'
import { readFileSync } from 'node:fs'
const near = (a, b, e = 1e-7) => {
  assert.equal(a.length, b.length)
  a.forEach((x, i) => assert.ok(Math.abs(x - b[i]) < e))
}
test('round Jacobi field fixes the longitudinal direction and scales the normal plane', () => {
  for (const k of [-1, 0, 1]) {
    const c = k === 1 ? Math.cos(0.8) : k === 0 ? 1 : Math.cosh(0.8)
    const ric = [2 * k, 0, 0, 0, 2 * k, 0, 0, 0, 2 * k]
    near(frozenCloud(ric, [2, 0, 0], 0.8), [1, 0, 0, 0, c, 0, 0, 0, c])
    near(frozenCloud(ric, [1, 1, 0], 0.8), [
      (1 + c) / 2,
      (1 - c) / 2,
      0,
      (1 - c) / 2,
      (1 + c) / 2,
      0,
      0,
      0,
      c,
    ])
  }
})
test('live chains match checked-in examples, react to time and reflect after surgery', () => {
  for (const [name, code] of Object.entries(liveExamples)) {
    assert.equal(readFileSync('examples/' + name + '.live', 'utf8').trim(), code)
    const start = live(code, -2).nodes,
      end = live(code, 2).nodes
    assert.notDeepEqual(start.at(-1).data, end.at(-1).data)
    if (name === 'liveCaps')
      near(end.find((n) => n.name === 'Cloud').data, end.find((n) => n.name === 'Mirror').data)
  }
  const t = live(liveExamples.liveFlow, 0).nodes
  const fixed = live(liveExamples.liveFlow.replace('Seed,16,1', 'Seed,16,0'), 0).nodes
  assert.notDeepEqual(t.at(-1).data, fixed.at(-1).data)
  assert.deepEqual(t[1].data, fixed[1].data)
})
test('invalid links and domains fail before use', () => {
  for (const bad of [
    'X = scalar(Y)\nY = scalar(X)',
    'A = cloudLab(t,t,t)',
    'A = flowLab(0.5,t,0)',
    'A = leftLab(0,t,0)',
    'X = norm(missing)',
    'A = feedbackLab(x,4,0.2)\nx = vector(1,0,0)',
  ])
    assert.throws(() => live(bad, 0))
  assert.throws(() => labs.get('cloudLab').run([1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 0, 0], [1]))
  assert.throws(() => frozenCloud(Array(9).fill(0), [0, 0, 0], 1))
})
