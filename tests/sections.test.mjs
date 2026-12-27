import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sections, readSections, sectionSource } from '../src/sections.ts'
import { sectionExamples } from '../src/section-examples.ts'
import { integralModule, localModule } from '../src/arithmetic.ts'
const [triangle, patches, cycle, corners, layers, twist] = sectionExamples.map((x) => x.source)
test('all examples round trip and every active row kills every basis vector', () => {
  for (const { source } of sectionExamples) {
    const r = sections(source)
    assert.deepEqual(sections(sectionSource(readSections(source))), r)
    assert.equal(r.rank + r.survivors, r.dimension)
    assert.equal(r.rank + r.dependencies.length, r.rows.length)
    for (const v of r.basis)
      for (const row of r.rows)
        assert.equal(
          row.reduce((s, a, i) => s + Number(a) * Number(v[i]), 0),
          0,
        )
  }
})
test('reflection removes one section and the inclusion records the remaining direction', () => {
  const open = sections(triangle),
    closed = sections(triangle.replace('off CA', 'seam CA'))
  assert.deepEqual(open.coefficients, ['0', '1'])
  assert.deepEqual(closed.failed, ['CA'])
  assert.deepEqual(
    closed.tests.map((t) => t.lost),
    [2, 2, 1],
  )
  assert.deepEqual(closed.tests[2].excluded, open.system.probe)
  assert.deepEqual(closed.tests[2].inclusion, [['1', '0']])
  assert.equal(closed.survivors, 1)
  assert.deepEqual(closed.basis, [['1', '0', '1', '0', '1', '0']])
  assert.deepEqual(sections(cycle).dependencies, [['1', '1', '1']])
})
test('affine patch values, slopes and fractions', () => {
  assert.equal(sections(patches).compatible, true)
  const strict = sections(patches.replace('off Slope', 'seam Slope'))
  assert.deepEqual(strict.failed, ['Slope'])
  assert.deepEqual(strict.tests[1].residual, ['3'])
  const fractional = sections(
    'glue Q\nspace X = 1\nspace Y = 1\nseam S X Y = 1/3 | 1/2\nprobe = 3,2',
  )
  assert.equal(fractional.compatible, true)
  assert.deepEqual(fractional.basis, [['3/2', '1']])
})
test('tensor tests retain spectator factors and use declaration order for reversed endpoints', () => {
  assert.deepEqual(sections(corners.replace('off Last', 'seam Last')).basis, [
    ['0', '1', '0', '0'],
    ['0', '0', '1', '0'],
  ])
  const a = sections(layers)
  assert.equal(a.survivors, 6)
  assert.deepEqual(a.rows, sections(layers.replace('X Y = 1,0 | 0,1', 'Y X = 0,1 | 1,0')).rows)
  assert.deepEqual(
    a.rows.map((r) => r.indexOf('1')),
    [2, 3],
  )
})
test('the zero rational kernel need not remain zero after reduction', () => {
  const r = sections(twist)
  assert.equal(r.survivors, 0)
  assert.equal(localModule(integralModule(r.rows), 2, 1).kernelSize, '2')
  assert.equal(localModule(integralModule(r.rows), 3, 1).kernelSize, '1')
})
test('empty constraints and malformed or oversized systems', () => {
  assert.equal(sections('glue Free\nspace A = 2').survivors, 2)
  for (const s of [
    'glue X',
    'glue X\nspace A = 0',
    cycle.replace('B = 1', 'A = 1'),
    cycle.replace('AB A B', 'AB A X'),
    cycle.replace('AB A B', 'AB A A'),
    cycle.replace('1 | 1', '1;2 | 1'),
    cycle.replace('1 | 1', '1,2 | 1'),
    cycle.replace('1 | 1', '1/0 | 1'),
    corners.replace('X = 2', 'X = 8'),
    triangle + '\nprobe = 1',
  ])
    assert.throws(() => sections(s))
})
