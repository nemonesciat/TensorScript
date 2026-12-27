import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cohomology } from '../src/cohomology.ts'
import { cohomologyLean } from '../src/cohomology-lean.ts'
import { cohomologyExamples } from '../src/cohomology-examples.ts'
const [triangle, diagonal, pair, interval, joint] = cohomologyExamples.map((e) => e.source)
test('filling changes cohomology and detects the identical obstruction as nonclosure', () => {
  const { complexes, probes } = cohomology(triangle)
  assert.deepEqual(
    complexes.map((c) => c.degrees.map((h) => h.betti)),
    [
      [1, 1],
      [1, 0, 0],
    ],
  )
  assert.deepEqual(
    complexes.map((c) => c.euler),
    [0, 1],
  )
  assert.deepEqual(
    probes.map((p) => p.status),
    ['survives', 'boundary', 'not closed'],
  )
  assert.deepEqual(probes[0].detector, ['1', '1', '1'])
  assert.equal(probes[0].pairing, '1')
  assert.deepEqual(probes[2].defect, ['1'])
  assert.equal(probes[2].coordinates, null)
  const [x, y, z] = probes[1].primitive.map(Number)
  assert.deepEqual([y - x, z - y, x - z], [2, 3, -5])
  assert.throws(() => cohomology(triangle.replace('d 1 = 1,1,1', 'd 1 = 1,1,-1')), /basis vector/)
})
test('section kernels, quotient complements and direct sums', () => {
  assert.deepEqual(cohomology(diagonal).complexes[0].degrees[0].representatives, [
    ['0', '-1', '1', '0'],
  ])
  const c = cohomology(pair).complexes[0]
  assert.equal(c.degrees[0].cokernel.length, 1)
  assert.equal(cohomology(pair.replace('1,2, 1,2', '1,2, 1,14')).probes[0].status, 'boundary')
  assert.deepEqual(
    cohomology(joint).complexes.map((c) => c.euler),
    [2, 0, 2],
  )
})
test('commuting maps, induced actions and homotopies', () => {
  const report = cohomology(interval)
  assert.deepEqual(report.arrows[0].induced, report.arrows[1].induced)
  assert.ok(report.arrows.every((a) => a.quasiIsomorphism))
  assert.deepEqual(report.homotopies, ['Slide'])
  assert.throws(() => cohomology(interval.replace('h 1 = 0,1', 'h 1 = 0,0')), /fails/)
  assert.throws(() => cohomology(interval.replace('f 1 = 1', 'f 1 = 2')), /commute/)
  const q = cohomology('domain Rat\ncomplex X = 1\nmap F : X -> X\nf 0 = 0')
  assert.equal(q.arrows[0].quasiIsomorphism, false)
})
test('exact fractions, empty cohomology and malformed declarations', () => {
  const s = 'domain Rat\ncomplex A = 1,1\nd 0 = 2/3\nprobe A 1 = 1/2'
  assert.deepEqual(cohomology(s).probes[0].primitive, ['3/4'])
  for (const bad of [
    'domain Int',
    s.replace('2/3', '0/0'),
    s.replace('1,1', '0,1'),
    s.replace('2/3', '2,3'),
    s.replace('probe A 1', 'probe A 9'),
  ])
    assert.throws(() => cohomology(bad))
})
test(
  'Lean checks exact frame entries and rejects a changed target',
  { skip: !process.env.LEAN_BIN },
  () => {
    const proof = cohomologyLean(triangle + '\n' + joint.split('\n').slice(1).join('\n'))
    const run = (code) =>
      spawnSync(process.env.LEAN_BIN, ['--stdin'], { input: code, encoding: 'utf8' })
    const r = run(proof)
    assert.equal(r.status, 0, r.stdout + r.stderr)
    assert.equal(run(proof.replace('= (1) := by decide', '= (2) := by decide')).status, 1)
  },
)
