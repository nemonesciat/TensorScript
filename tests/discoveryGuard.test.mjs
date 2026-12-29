import test from 'node:test'
import assert from 'node:assert/strict'
import { expand, parse, emit, invent } from '../src/recursiveVocabulary.ts'
import { bound, discover, uniform, specialize, leanBank } from '../src/discoveryGuard.ts'
import { finiteEvidence } from '../src/proofs/finite.ts'
test('every certified shortcut agrees with exhaustive reparsing through length eight and one prior rule', () => {
  let tried = 0
  for (const bank of [[], ...[0, 1, 2, 3].map((n) => [{ left: n >> 1, right: n % 2 }])]) {
    const names = expand(bank)
    for (let n = 2; n < 512; n++) {
      const w = n.toString(2).slice(1).replaceAll('0', 'L').replaceAll('1', 'R')
      const plan = parse(w, bank)
      for (let left = 0; left < names.length; left++)
        for (let right = 0; right < names.length; right++) {
          if (names.includes(names[left] + names[right])) continue
          const candidate = { left, right },
            ctx = { w, plan, names, candidate, bank }
          const gain = plan.tokens.length - parse(w, [...bank, candidate]).tokens.length
          for (const m of ['absent', 'packing', 'potential']) {
            const r = bound(ctx, m)
            if (r.gain !== undefined) assert.equal(r.gain, gain)
          }
          tried++
        }
    }
  }
  assert.equal(tried, 18360)
})
test('ambiguous token boundaries can require a full parse', () => {
  const bank = [{ left: 0, right: 0 }],
    candidate = { left: 2, right: 0 },
    w = 'LLL',
    plan = parse(w, bank)
  assert.deepEqual(plan.tokens, [0, 2])
  assert.equal(
    bound({ bank, candidate, w, plan, names: expand(bank) }, 'potential').gain,
    undefined,
  )
  assert.equal(parse(w, [...bank, candidate]).tokens.length, 1)
})
test('a redefined name breaks replay while the saved snapshot stays valid', () => {
  const w = 'LRLR',
    saved = emit(w, [{ left: 0, right: 1 }]).source
  assert.ok(finiteEvidence(saved).passed)
  assert.equal(finiteEvidence(saved.replace('compose(t0,t1)', 'compose(t1,t0)')).passed, false)
  assert.ok(finiteEvidence(saved).passed)
})
test('specialization and generated rule laws', () => {
  const H = ['LR'.repeat(8), 'LR'.repeat(8)],
    cal = discover(H, uniform('exact'), true)
  const run = discover(H, specialize([cal]))
  assert.deepEqual(run.bank, invent(H).bank)
  assert.deepEqual(run.gains, cal.gains)
  assert.match(leanBank(run.bank), /theorem rule5/)
  assert.throws(() => discover(H, ['invalid']))
})
