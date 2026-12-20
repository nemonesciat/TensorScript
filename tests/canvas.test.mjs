import test from 'node:test'
import assert from 'node:assert/strict'
import {
  readCanvas,
  traceCanvas,
  connectCanvas,
  canvasLean,
  printCanvas,
} from '../src/proofs/canvas.ts'
import { proofExamples as e } from '../src/proofs/canvas-examples.ts'
test('trace reachable hypotheses once and ignore disconnected premises', () => {
  const g = readCanvas(e.logic + 'given extra : Extra\nrule unrelated : Q => P')
  assert.deepEqual(traceCanvas(g).premises, ['both'])
  assert.equal(traceCanvas(g).order.length, 5)
  assert.doesNotMatch(canvasLean(printCanvas(g)), /extra|unrelated/)
  assert.match(canvasLean(e.chain), /rule_compose : p_InvertibleA → p_InvertibleB → p_InvertibleBA/)
  assert.equal(traceCanvas(g, 'q').order.join(','), 'both,q')
})
test('reconnect or detach a premise without changing the original', () => {
  const g = readCanvas(e.surgery)
  assert.deepEqual(traceCanvas(g).open, ['glue.2 needs RightSphere'])
  assert.throws(() => canvasLean(e.surgery), /glue.2/)
  assert.throws(() => connectCanvas(g, 'glue', 2, 'left'), /needs/)
  const h = connectCanvas(g, 'glue', 2, 'right')
  assert.equal(traceCanvas(h).status, 'conditional')
  assert.equal(traceCanvas(g).status, 'open')
  assert.equal(printCanvas(connectCanvas(h, 'glue', 2)), printCanvas(g))
})
test('cycles, duplicate input and malformed formulas are rejected', () => {
  for (const text of [
    e.blank + 'rule x : P => P\nlink x -> x.1',
    e.chain + 'link b -> compose.2',
    e.blank + 'given target : Q',
    e.blank + 'given p : A ->',
    e.blank + 'given p : (A & B',
    e.blank + 'link x -> target.1',
    e.blank + 'goal other : Q',
  ])
    assert.throws(() => readCanvas(text))
})
test('nested logical formulas roundtrip and implication elimination emits a Lean application', () => {
  const s =
    'given h : A & B -> C\ngiven p : A & B\napply app : A & B, C\ngoal end : C\nlink h -> app.1\nlink p -> app.2\nlink app -> end.1'
  assert.match(canvasLean(s), /h_h h_p/)
  for (const src of [...Object.values(e), s, 'first x : P & Q, R -> S\ngoal g : P & Q'])
    assert.deepEqual(readCanvas(printCanvas(readCanvas(src))), readCanvas(src))
})
