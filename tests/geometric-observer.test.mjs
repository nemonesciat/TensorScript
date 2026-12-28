import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { geometricObserver as inspect } from '../src/geometric-observer.ts'
import { descent } from '../src/descent.ts'
const sample = JSON.parse(fs.readFileSync('examples/seams.observer.json'))
const edges = sample.seams.map((s) => s.edge)
test('two loops price detection separately from building a section', () => {
  const r = inspect(sample)
  assert.equal(r.compatible, 128)
  assert.equal(r.extensions, 32)
  assert.equal(r.initial.mean, 6)
  assert.equal(r.initial.worst, 9)
  assert.deepEqual(r.hindsight, { cost: 3, edges: ['AB', 'BC', 'AC'] })
  const failed = inspect({ ...sample, visible: edges.slice(0, 3) })
  assert.deepEqual(failed.cycle, ['A', 'B', 'C', 'A'])
  assert.equal(failed.remaining.mean, 0)
  const input = structuredClone(sample)
  input.seams[2].sign = 1
  input.visible = r.fixed.edges
  const yes = inspect(input)
  assert.equal(yes.status, 'extends')
  assert.equal(yes.section, null)
  const build = inspect({ ...input, goal: 'reconstruct' })
  assert.equal(build.remaining.nextMean, 'CD')
  assert.equal(build.remaining.mean, 9)
  assert.deepEqual(
    build.witnesses.map((w) => w.section[3]),
    [1, -1],
  )
  assert.deepEqual(inspect({ ...input, visible: edges }).section, [1, 1, 1, -1, -1, -1])
})
test('all 128 assignments agree with exact rational descent', () => {
  for (let m = 0; m < 128; m++) {
    const seams = sample.seams.map((s, i) => ({ ...s, sign: m & (1 << i) ? -1 : 1 }))
    const r = inspect({ ...sample, seams, visible: edges })
    const x = descent(r.source).steps.at(-1).solution
    assert.deepEqual(x?.map(Number) ?? null, r.section)
    if (!x) {
      assert.equal(r.cycle[0], r.cycle.at(-1))
      const sign = r.cycle
        .slice(1)
        .reduce((p, b, i) => p * seams[edges.indexOf([r.cycle[i], b].sort().join(''))].sign, 1)
      assert.equal(sign, -1)
    }
  }
})
test('optimal suggestions use visible data only, trees need no detection reads', () => {
  const tree = inspect({ ...sample, seams: sample.seams.slice(0, 2) })
  assert.equal(tree.status, 'extends')
  assert.equal(tree.fixed.cost, 0)
  for (const goal of ['detect', 'reconstruct']) {
    let sum = 0,
      max = 0
    for (let m = 0; m < 128; m++) {
      const seams = sample.seams.map((s, i) => ({ ...s, sign: m & (1 << i) ? -1 : 1 }))
      const visible = []
      for (;;) {
        const r = inspect({ goal, seams, visible })
        const next = r.remaining.nextMean
        if (!next) {
          assert.ok(
            r.section || r.status === 'obstructed' || (goal === 'detect' && r.status === 'extends'),
          )
          sum += r.spent
          max = Math.max(max, r.spent)
          break
        }
        assert.ok(!visible.includes(next))
        visible.push(next)
      }
    }
    const p = inspect({ ...sample, goal }).initial
    assert.equal(sum / 128, p.mean)
    assert.ok(max >= p.worst)
  }
})
test('reject disconnected, repeated and invalid measurements', () => {
  for (const v of [
    { visible: ['AA'] },
    { visible: ['AB', 'AB'] },
    { seams: sample.seams.filter((s) => s.edge !== 'CD') },
    { seams: [sample.seams[0], sample.seams[0]] },
    { seams: [{ edge: 'AB', sign: 0, cost: 1 }] },
  ])
    assert.throws(() => inspect({ ...sample, ...v }))
})
