import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compile, evaluate } from '../src/core.ts'
import { advance, replay } from '../src/recurrent.ts'
import { fiber, step, inspectStep, sampledLift, slice, compare } from '../src/fields/feedback.ts'
const example = (name) => readFileSync('examples/' + name + '.tsr', 'utf8')
test('coupled updates read the same frame and preserve type', () => {
  const src = example('recurrent')
  const frames = replay(src, { X: 'nextX', Y: 'nextY' }, 2)
  assert.equal(frames[2].includes('vector(2,0)'), true)
  assert.deepEqual(evaluate(compile(frames[2])).values.Y, ['0', '2'])
  assert.throws(() => advance(src, { nextX: 'Y' }))
  assert.throws(() => advance(src + '\na = scalar(1)', { X: 'a' }), /types/)
  assert.throws(() => replay(src, {}, 100))
  assert.throws(() => advance(src + '\nassert X = Y', { X: 'Y' }), /failed/)
})
test('recorder versus feedback and numerical tangent', () => {
  for (const b of [0, 4, 8, 16]) {
    const points = slice(0.2, b, 3)
    for (const state of points) {
      const q = fiber(0.2, state.word, b, 34, 55)
      assert.ok(Math.hypot(state.x - q.x, state.y - q.y) < 1e-7)
      const { jacobian } = inspectStep(state, b)
      const keys = ['t', 'x', 'y']
      keys.forEach((k, j) => {
        const at = (h) => step({ ...state, [k]: state[k] + h }, b)
        keys.forEach((v, i) =>
          assert.ok(Math.abs((at(1e-6)[v] - at(-1e-6)[v]) / 2e-6 - jacobian[i * 3 + j]) < 1e-8),
        )
      })
    }
    assert.equal(compare(points[0], points[13], 1, b).gap === 0, b === 0)
  }
})
test('lift on rounded rays agrees with normalized dynamics', () => {
  const src = example('memory-angle')
  assert.deepEqual(evaluate(compile(src)).checks, [true, true, true])
  for (const b of [4, 8, 16]) {
    const a = fiber(0.3, '120', b),
      next = step(a, b)
    const { values: v, checks } = evaluate(compile(sampledLift(src, a, b)))
    assert.deepEqual(checks, [true])
    const r = Math.hypot(+v.nextZ[0], +v.nextZ[2])
    assert.ok(
      Math.hypot(
        v.nextZ[0] / r - Math.cos(next.t),
        v.nextZ[2] / r - Math.sin(next.t),
        v.nextY[0] / r - next.x,
        v.nextY[2] / r - next.y,
      ) < 5e-6,
    )
  }
})
