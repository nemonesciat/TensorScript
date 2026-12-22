import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { begin, replay, exportProof } from '../src/proofs/diagram-proof.ts'
import { theoremProgram } from '../src/proofs/theorems.ts'
import { bianchiProof } from '../src/proofs/bianchi.ts'
const core = readFileSync('lean/Bianchi.lean', 'utf8')
for (const [id, premise, count] of [
  ['first', true, 6],
  ['second', true, 21],
  ['second', false, 18],
]) {
  const s = begin(id)
  s.premise = premise
  s.moves = replay(s)
    .options.reverse()
    .map(([p, n]) => [n, p])
  test(id + ' replay ' + count + ' pairs in reverse order', () => {
    assert.equal(s.moves.length, count)
    const state = replay(JSON.parse(JSON.stringify(s)))
    assert.equal(state.goal, premise ? 'closed' : 'defect')
    assert.equal(state.left.length, premise ? 0 : 6)
    const out = exportProof(s, core)
    if (id === 'first') {
      assert.equal(bianchiProof(out.source).pairs.length, 6)
      assert.match(out.lean, /theorem pair1[^]*?productSym Γ/)
    } else {
      const report = theoremProgram(out.source).report
      assert.equal(report.targets[0].applications, count + 3)
      assert.equal(report.proof.at(-1).assumptions.includes('Commutes'), premise)
      assert.throws(() => theoremProgram(out.source.replace('  use expand1(i,j,k,x,y,z)', '')))
      if (premise)
        assert.throws(() => theoremProgram(out.source.replaceAll('  assume commuting', '')))
    }
    assert.throws(() => replay({ ...s, moves: [s.moves[0], s.moves[0]] }))
    assert.throws(() => exportProof({ ...s, moves: s.moves.slice(1) }, core))
    if (premise) assert.throws(() => replay({ ...s, premise: false }))
  })
  test('Lean checks ' + count + ' diagram cancellations', { skip: !process.env.LEAN_BIN }, () => {
    const input = exportProof(s, core).lean
    assert.doesNotMatch(input, /\b(sorry|axiom|native_decide)\b/)
    const r = spawnSync(process.env.LEAN_BIN, ['--stdin'], {
      input,
      encoding: 'utf8',
      windowsHide: true,
      timeout: 120000,
    })
    assert.equal(r.status, 0, String(r.error || r.stdout + r.stderr))
  })
}
test('reject wrong signs, slot mismatch and noncommutative reordering', () => {
  for (const [id, a, b] of [
    ['first', 'Rbcd.1', 'Rbcd.2'],
    ['first', 'Rbcd.1', 'Rcdb.1'],
    ['second', 'row1.11', 'row1.12'],
    ['second', 'row1.1', 'missing'],
  ]) {
    assert.throws(() => replay({ ...begin(id), moves: [[a, b]] }))
  }
})
