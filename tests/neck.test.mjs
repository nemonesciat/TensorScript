import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { flow } from '../src/fields/flow.ts'
import { leanInput } from '../src/proofs/lean-input.ts'
import { compile, evaluate } from '../src/core.ts'
import { emitLean } from '../src/lean.ts'
test('round control tracks the exact squared radius and has no surgical neck', () => {
  const { frames, mid } = flow('flow = neckpinch(0,64)')
  for (const f of frames) assert.ok(Math.abs(f.r[mid] ** 2 - (1 - 4 * f.time)) < 0.001)
  assert.throws(() => flow('flow = neckpinch(0,64)\ncaps = surgery(flow)'))
})
test('neck refinement, curvature and cap boundaries', () => {
  let coarse
  for (const n of [128, 256]) {
    const { frames, mid, caps } = flow('flow = neckpinch(0.8,' + n + ')\ncaps = surgery(flow)')
    const f = frames.at(-1)
    assert.ok(
      f.r[mid] < 0.0481 && Math.max(...f.r) > 0.31 && f.tangent[mid] > 400 && f.radial[mid] < 0,
    )
    assert.ok(
      frames.every(
        (q, i) => !i || (q.time > frames[i - 1].time && q.r[mid] < frames[i - 1].r[mid]),
      ),
    )
    if (coarse) assert.ok(Math.abs(f.time - coarse) < 0.0001)
    coarse = f.time
    for (const half of caps) {
      assert.equal(half[0][1], 0)
      assert.equal(half.at(-1)[1], 0)
      assert.ok(half.every(([x], i) => !i || x > half[i - 1][0]))
    }
  }
  assert.throws(() => flow('flow = neckpinch(0.999,128)'))
})
test('Lean data import preserves assertions, including false ones, without running code', () => {
  const text = readFileSync('examples/neck.lean', 'utf8')
  const src = leanInput(text)
  assert.deepEqual(evaluate(compile(src)).checks, [true])
  assert.match(emitLean(compile(src)), /theorem claim1/)
  assert.deepEqual(evaluate(compile(leanInput(text.replace('[[2', '[[1')))).checks, [false])
  for (const bad of [
    '#eval 1',
    'def A : List (List Int) := [[1],[2]]',
    text.replace('by decide', 'by sorry'),
  ])
    assert.throws(() => leanInput(bad))
})
