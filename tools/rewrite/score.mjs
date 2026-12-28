import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { table, specialize, prove } from '../../src/rewrite.ts'
const read = (name) => JSON.parse(readFileSync(new URL(name + '.json', import.meta.url)))
const { programs, analysis, tasks } = read('plan'),
  answers = read('answers')
assert.equal(answers.length, 32)
assert.equal(programs.length, 16)
for (const p of programs)
  for (const s of p.samples) {
    assert.equal(s.generated, 3)
    assert.equal(s.input, 80)
  }
let calls = 0,
  correct = [0, 0, 0],
  wins = [0, 0, 0],
  losses = [0, 0, 0],
  savings = [0, 0, 0]
const byLaw = analysis.map(() => [0, 0, 0])
const difficulty = {}
for (const [k, t] of tasks.entries()) {
  const a = answers[k]
  assert.deepEqual(a.expressions, [t.input, t.learned.output, t.rule.output])
  const expected = table(t.input)
  const y = expected[t.x * 4 + t.y]
  const oracle = [
    t.x + t.y + 4,
    t.x * t.y + 4 * t.x,
    t.x - t.y,
    t.x,
    t.x * t.x - 1,
    t.x * t.x - t.y * t.y,
    5 * t.x,
    2 * t.x,
  ][t.i]
  assert.equal(y, (((oracle + (t.j % 2 ? -t.y : t.x)) % 4) + 4) % 4)
  calls += Object.keys(a.results).length
  const ok = a.expressions.map((e) => {
    assert.deepEqual(table(e), expected)
    const { prompt, p, input, generated } = a.results[e]
    assert.ok(prompt.endsWith('x=' + t.x + ', y=' + t.y + '\n' + e + ' mod 4 ='))
    assert.ok(
      p.length === 4 && p.every((x) => x >= 0) && Math.abs(p.reduce((a, b) => a + b) - 1) < 1e-4,
    )
    assert.equal(input, 52)
    assert.equal(generated, 1)
    return Number(p.indexOf(Math.max(...p)) === y)
  })
  for (let j = 0; j < 3; j++) {
    const n = a.expressions[j].match(/[-+*]/g).length
    const bucket = (difficulty[j + '/' + n] ??= { correct: 0, count: 0 })
    bucket.correct += ok[j]
    bucket.count++
    correct[j] += ok[j]
    byLaw[t.i][j] += ok[j]
    wins[j] += Number(ok[j] > ok[0])
    losses[j] += Number(ok[j] < ok[0])
    savings[j] += [0, t.learned.saving, t.rule.saving][j]
  }
}
const proposals = analysis.flatMap((a) => a.proofs).filter((p) => p.valid).length
const rules = analysis.flatMap((a) => {
  const k = a.proofs.findIndex((p) => p.valid)
  return k < 0 ? [] : [{ source: a.source, target: a.candidates[k] }]
})
let transfers = 0
for (const law of rules)
  for (const x of ['x-y', 'x+y', 'x*y', 'y+1'])
    for (const y of ['x+y', 'y-x', 'x*x', 'x+2']) {
      assert.ok(prove(specialize(law, x, y)).valid)
      transfers++
    }
console.log({
  proposals,
  rules,
  transfers,
  calls,
  correct,
  wins,
  losses,
  savings,
  byLaw,
  difficulty,
})
