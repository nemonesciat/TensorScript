// Pass the private JSONL to audit the block selector, or replay compact public pairs.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { localPatch } from '../../src/local-patch.ts'
const lines = readFileSync(process.argv[2] ?? new URL('pairs.jsonl', import.meta.url), 'utf8')
  .trim()
  .split(/\r?\n/)
  .map((s) => JSON.parse(s))
assert.equal(lines.length, 36)
const arms = ['native', 'repeat', 'full', 'local', 'random', 'glue']
const rows = lines.map((r, i) => {
  assert.equal(r.i, i)
  const [a, b, op, form] = r.task
  assert.ok(['add', 'mul'].includes(op))
  const x = op === 'add' ? a + b : a * b
  const y = op === 'add' ? 2 * x : x + 2
  const truth = x + ',' + y
  const key = [Math.min(a, b), Math.max(a, b)].join('-')
  const edited = r.style > 0
  if (r.energy) {
    assert.equal(r.energy.length, 960)
    const q = localPatch({
      mode: 'blocks',
      energy: r.energy,
      charts: [r.left, r.right],
      protected: [],
    })
    assert.deepEqual(q.local, r.local)
    assert.deepEqual(q.union, [...new Set([...r.left, ...r.right])].sort((a, b) => a - b))
    assert.equal(new Set(r.random).size, r.local.length)
    const sum = (ids) => ids.reduce((s, j) => s + r.energy[j], 0)
    r.summary = {
      local: q.local.length,
      glue: q.union.length,
      overlap: r.left.length + r.right.length - q.union.length,
      localFraction: q.retained / q.total,
      glueFraction: sum(q.union) / q.total,
      scale: Math.sqrt(q.retained / sum(r.random)),
    }
  }
  for (const arm of arms) {
    assert.match(r.ans[arm], /^[1-9]\d\d,[1-9]\d\d$/)
  }
  if (process.argv.includes('--compact')) {
    console.log(
      JSON.stringify({ i, task: r.task, style: edited ? 1 : -1, summary: r.summary, ans: r.ans }),
    )
  }
  return { key, form, op, edited, summary: r.summary, ans: r.ans, truth }
})
if (process.argv.includes('--compact')) process.exit(0)
assert.equal(new Set(rows.map((r) => r.key)).size, 24)
assert.equal(new Set(rows.filter((r) => r.form === 'prose').map((r) => r.key)).size, 24)
function report(label, rs) {
  console.log(label, rs.length, 'edits', rs.filter((r) => r.edited).length)
  for (const arm of arms) {
    let kept = 0,
      gain = 0,
      loss = 0,
      miss = 0,
      drift = 0,
      finalOnly = 0,
      partial = 0
    for (const { truth, ans } of rs) {
      const ok = truth === ans.native,
        now = truth === ans[arm]
      if (ok) {
        if (now) kept++
        else loss++
      } else if (now) gain++
      else miss++
      drift += Number(ans[arm] !== ans.native)
      finalOnly += Number(ans[arm].split(',')[1] === truth.split(',')[1])
      partial += Number(ans[arm].split(',')[0] === truth.split(',')[0])
    }
    console.log(arm, { correct: kept + gain, kept, gain, loss, miss, drift, partial, finalOnly })
  }
}
report('all', rows)
report(
  'edited',
  rows.filter((r) => r.edited),
)
for (const f of ['prose', 'words', 'symbols'])
  report(
    f,
    rows.filter((r) => r.form === f),
  )
for (const op of ['add', 'mul'])
  report(
    op,
    rows.filter((r) => r.form === 'prose' && r.op === op),
  )
const edited = rows.filter((r) => r.edited)
for (const k of Object.keys(rows[0].summary)) {
  const a = edited.map((r) => r.summary[k]).sort((x, y) => x - y)
  console.log(k, Math.min(...a), a.reduce((s, x) => s + x, 0) / a.length, Math.max(...a))
}
for (const arm of arms) {
  const pairs = rows
    .filter((r) => r.form !== 'prose')
    .map((r) => [r, rows.find((s) => s.form === 'prose' && s.key === r.key)])
  console.log(
    'pairs',
    arm,
    'agree',
    pairs.filter(([r, s]) => r.ans[arm] === s.ans[arm]).length,
    'both correct',
    pairs.filter(([r, s]) => r.ans[arm] === s.ans[arm] && r.ans[arm] === r.truth).length,
  )
}
