import test from 'node:test'
import assert from 'node:assert/strict'
import { covers, coversLean } from '../src/covers.ts'
import { coverExamples } from '../src/cover-examples.ts'
const [loop, split, cut, shell, reverse] = coverExamples.map((e) => e.source)
test('nonlocal obstruction becomes local on filling, then a primitive repairs it', () => {
  const r = covers(loop)
  assert.deepEqual(r.probe.detector, ['1', '-1', '1'])
  assert.deepEqual(r.pairings, ['1'])
  const full = loop.replace('AB AC BC', 'ABC')
  assert.deepEqual(covers(full).defect, [{ cell: 'ABC', value: '1' }])
  assert.equal(covers(full.replace('1,0,0', '1/2,1/2,0')).probe.status, 'boundary')
  assert.match(coversLean(loop), /theorem obstruction/)
})
test('a split, cut and orientation reversal have distinct effects', () => {
  assert.equal(covers(split).comparison[1].rank, 1)
  assert.deepEqual(covers(split).comparison[1].map[1], ['0', '0', '0'])
  assert.deepEqual(covers(cut).comparison[1].lost, [['1']])
  assert.deepEqual(covers(reverse).comparison[1].induced, [['-1']])
})
test('quadruple catches a triple defect', () => {
  assert.equal(covers(shell).pairings[0], '1')
  assert.equal(covers(shell.replace('ABC ABD ACD BCD', 'ABCD')).defect[0].value, '-1')
})
test('equal Betti numbers alone do not establish agreement', () => {
  const x = covers(reverse.replace('X:B Y:A Z:C', 'X:A Y:A Z:A')).comparison[1]
  assert.equal(x.coarse, x.fine)
  assert.equal(x.rank, 0)
  assert.equal(x.lost.length, 1)
  assert.equal(x.detectors.length, 1)
})
test('reject invalid parents, missing overlaps, dimensions and extra data', () => {
  for (const s of [
    loop.replace(' C:C', ''),
    loop.replace('ABC', 'AB BC'),
    loop.replace('1,0,0', '1'),
    loop + '\nextra',
    loop.replace('ABC', 'AABC'),
  ])
    assert.throws(() => covers(s))
})
