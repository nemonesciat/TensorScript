import { dirname, join } from 'node:path'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { localPatch } from '../../src/local-patch.ts'
const source = process.argv[2]
const read = (p) => readFileSync(p, 'utf8').trim()
const rows = read(source ?? new URL('pairs.jsonl', import.meta.url))
  .split(/\r?\n/)
  .map((s) => JSON.parse(s))
assert.equal(rows.length, 24)
const methods = ['native', 'repeat', 'A', 'B', 'mean', 'tangent', 'rewrite']
const keys = new Set()
const norm = (x) => Math.hypot(...x)
const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-9 * Math.max(1, Math.abs(x)))
for (const [i, r] of rows.entries()) {
  assert.equal(i, r.i)
  const [a, b, op] = r.task
  keys.add([Math.min(a, b), Math.max(a, b)].join(','))
  assert.ok(['mul', 'add'].includes(op))
  if (source) {
    const { ans, lengths, ...meta } = r
    assert.deepEqual(meta, JSON.parse(read(join(dirname(source), 'pre' + i + '.json'))))
    assert.equal(r.edges.length, 30)
    assert.ok(r.edges.every((row) => row.length === 32))
    const result = localPatch({ mode: 'overlap', layers: r.edges })
    close(result.raw, r.scores[1])
    close(result.residual, r.scores[0])
    // Sufficient summaries for scoring. Keep individual state measurements local.
    r.stats = result.components.map((c) => [c.mean, c.norm])
    if (process.argv.includes('--compact'))
      console.log(JSON.stringify({ i, task: r.task, ans, lengths, stats: r.stats }))
  }
  r.residual = norm(r.stats.map((x) => x[1]))
  r.raw = Math.hypot(r.residual, Math.sqrt(32) * norm(r.stats.map((x) => x[0])))
  const x = op === 'mul' ? a * b : a + b,
    y = op === 'mul' ? x + 2 : x * 2
  r.ok = {}
  for (const k of methods) {
    assert.match(r.ans[k], /^[1-9]\d\d,[1-9]\d\d$/)
    r.ok[k] = r.ans[k] === x + ',' + y
  }
}
assert.equal(keys.size, 24)
if (process.argv.includes('--compact')) process.exit(0)
function auc(fails, passes, k) {
  if (!fails.length || !passes.length) return null
  let points = 0
  for (const f of fails) for (const p of passes) points += f[k] === p[k] ? 0.5 : Number(f[k] > p[k])
  return points / (fails.length * passes.length)
}
function report(rs) {
  for (const k of methods) {
    const count = (fn) => rs.filter(fn).length
    console.log(
      k,
      'exact, repairs, losses, drift',
      count((r) => r.ok[k]),
      count((r) => r.ok[k] && !r.ok.native),
      count((r) => !r.ok[k] && r.ok.native),
      count((r) => r.ans.native !== r.ans[k]),
    )
  }
  const eligible = rs.filter((r) => r.ok.A || r.ok.B)
  const both = eligible.filter((r) => r.ok.A && r.ok.B)
  const fails = eligible.filter((r) => !r.ok.mean),
    passes = eligible.filter((r) => r.ok.mean)
  console.log(
    'eligible',
    eligible.length,
    'losses',
    fails.length,
    'both',
    both.length,
    'both lost',
    both.filter((r) => !r.ok.mean).length,
    'mean alone',
    rs.filter((r) => !r.ok.A && !r.ok.B && r.ok.mean).length,
  )
  console.log('residual AUC', auc(fails, passes, 'residual'), 'raw AUC', auc(fails, passes, 'raw'))
}
report(rows)
// Post hoc check for operation confounding. This baseline uses task labels.
const eligible = rows.filter((r) => r.ok.A || r.ok.B)
const losses = eligible.filter((r) => !r.ok.mean)
const keeps = eligible.filter((r) => r.ok.mean)
for (const r of eligible) r.mul = Number(r.task[2] === 'mul')
console.log('operation AUC', auc(losses, keeps, 'mul'))
for (const k of ['residual', 'raw']) {
  const pairs = losses.flatMap((a) =>
    keeps.filter((b) => a.mul === b.mul).map((b) => (a[k] === b[k] ? 0.5 : Number(a[k] > b[k]))),
  )
  console.log('within operation', k, pairs.reduce((a, b) => a + b, 0), 'of', pairs.length)
}
for (const op of ['mul', 'add']) {
  console.log(op)
  report(rows.filter((r) => r.task[2] === op))
}
console.log('prompt token totals', ...[0, 1].map((i) => rows.reduce((s, r) => s + r.lengths[i], 0)))
