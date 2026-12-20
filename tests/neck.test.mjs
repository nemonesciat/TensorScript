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

import { surgeryLean, surgeryTrace } from '../src/proofs/surgery.ts'
import { capRadius } from '../src/fields/flow.ts'
test('continued components evolve separately, reflect and provide conditional evidence', () => {
  const source = readFileSync('examples/surgery.tsr', 'utf8')
  for (const [depth, n] of [
    [0.85, 64],
    [0.8, 128],
    [0.76, 256],
  ]) {
    const run = flow(source.replace('0.8, 128', depth + ', ' + n))
    const f = run.frames.at(-1),
      b = f.r[run.mid],
      k = f.radial[run.mid]
    const h = 1e-4
    assert.ok(Math.abs((2 * (capRadius(b, k, h) - b)) / (b * h) ** 2 + k * b) < 1e-5)
    const [a, z] = run.branches
    assert.notEqual(a[0].r, z[0].r)
    assert.equal(a.at(-1).time, 0.012)
    assert.ok(a.at(-1).r.length >= 129)
    assert.ok(
      a.every(
        (q, i) =>
          q.r[0] === 0 &&
          q.r.at(-1) === 0 &&
          q.r.slice(1, -1).every((x) => x > 0) &&
          (!i || q.time > a[i - 1].time),
      ),
    )
    assert.ok(a.at(-1).r.every((v, i) => Math.abs(v - z.at(-1).r.at(-1 - i)) < 1e-7))
    assert.match(surgeryLean(run), /theorem reconstruct/)
    const trace = surgeryTrace(run)
    assert.equal(trace.at(-1).status, 'conditional')
    assert.deepEqual(trace.at(-1).parents, ['left', 'right', 'cut'])
    assert.equal(trace.at(-2).status, 'finite agreement')
    z.at(-1).r[0] = 1
    assert.equal(surgeryTrace(run).at(-2).status, 'mismatch')
  }
  assert.throws(() => flow('flow = neckpinch(0.8, 128)\nbranches = continueFlow(caps)'))
  assert.throws(() => surgeryTrace(flow('flow = neckpinch(0.8, 128)')))
})
