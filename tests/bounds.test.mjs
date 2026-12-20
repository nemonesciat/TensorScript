import { test } from 'node:test'
import assert from 'node:assert/strict'
import { analyze, conditionalLean } from '../src/proofs/bounds.ts'
import { maps } from '../src/proofs/examples.ts'
import { spawnSync } from 'node:child_process'

test('every subset either derives the claim or returns a checked countermodel', () => {
  for (const { source } of maps) {
    const p = analyze(source)
    assert.ok(p.entailed)
    for (let mask = 0; mask < 2 ** p.premises.length; mask++) {
      const disabled = p.premises.filter((_, i) => mask & (1 << i)).map((h) => h.name)
      const a = analyze(source, disabled)
      const valid = (v, b) => (b.equal ? v[b.left] === v[b.right] : v[b.left] <= v[b.right])
      const accepts = (v) => a.premises.every((h) => disabled.includes(h.name) || valid(v, h))
      const values = Array.from({ length: 2 ** a.measures.length }, (_, n) =>
        Object.fromEntries(a.measures.map((m, i) => [m.name, (n >> i) & 1])),
      )
      assert.equal(
        a.entailed,
        values.every((v) => !accepts(v) || valid(v, p.goal)),
      )
      for (const { witness } of a.routes)
        if (witness) {
          assert.ok(accepts(witness))
          assert.ok(!valid(witness, p.goal))
        }
      if (!a.entailed) assert.throws(() => conditionalLean(source, disabled))
    }
  }
})
test('unknown facts, mixed units and invalid goals fail closed', () => {
  const s = maps.find((m) => m.title.startsWith('BSD')).source
  for (const t of [
    s.replace('Count', 'Time'),
    s.replace('goal algebraic', 'goal ghost'),
    s + '\ngoal analytic = analytic',
    s.replace('given zeros', 'given points'),
  ])
    assert.throws(() => analyze(t))
  assert.throws(() => analyze(s, ['ghost']))
  assert.ok(analyze('measure x : N | abstract\ngoal x = x').entailed)
  assert.doesNotMatch(conditionalLean(s), /sorry|axiom|https|Mordell/)
})
test(
  'Lean checks conditional maps with explicit hypotheses',
  { skip: !process.env.LEAN_BIN },
  () => {
    for (const { source } of maps) {
      const r = spawnSync(process.env.LEAN_BIN, ['--stdin'], {
        input: conditionalLean(source),
        encoding: 'utf8',
        windowsHide: true,
        timeout: 30000,
      })
      assert.equal(r.status, 0, r.stdout + r.stderr)
    }
  },
)
