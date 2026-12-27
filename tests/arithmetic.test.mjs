import { test } from 'node:test'
import assert from 'node:assert/strict'
import { arithmetic, integralModule, integralDegree, localModule } from '../src/arithmetic.ts'
import { integerInput } from '../src/module-input.ts'
import { readFileSync } from 'node:fs'
const src = readFileSync('examples/intersection.tsr', 'utf8')
const { matrix, target } = integerInput(src, 'A', 'b')
test('intersection, visible precision, localization and typed inputs', () => {
  const g = integralModule(matrix)
  assert.deepEqual(g.factors, ['1', '12'])
  assert.equal(g.index, '12')
  assert.deepEqual(
    [1, 2, 3, 4].map((k) => localModule(g, 2, k).kernelSize),
    ['2', '4', '4', '4'],
  )
  const r = localModule(g, 2, 3, target)
  assert.deepEqual(r.primary, ['4'])
  assert.equal(r.probe.divisor, '4')
  assert.equal(r.probe.residue, '1')
  assert.equal(localModule(g, 3, 5).kernelSize, '3')
  assert.equal(localModule(g, 5, 3, target).probe.integral, false)
  assert.throws(() => integerInput('domain Rat\n' + src, 'A'))
  assert.throws(() => integerInput(src.replace('b : Values', 'b : Coeff'), 'A', 'b'))
  for (const [p, k] of [
    [1, 2],
    [4, 1],
    [3, 0],
    [3, 33],
    [3, 1.5],
  ])
    assert.throws(() => localModule(g, p, k))
})
test('Smith recombines coprime pivots and preserves determinant sign and column lattice', () => {
  const g = integralModule([
    ['0', '4'],
    ['6', '0'],
  ])
  assert.deepEqual(g.factors, ['2', '12'])
  assert.equal(g.determinant, '-24')
  assert.deepEqual(g.hermite, [
    ['4', '0'],
    ['0', '6'],
  ])
  assert.deepEqual(
    g.hermite,
    integralModule([
      ['4', '4'],
      ['6', '0'],
    ]).hermite,
  )
  assert.equal(integralModule([['9007199254740993']]).determinant, '9007199254740993')
  const h = arithmetic(
    [
      ['0', '0', '0'],
      ['0', '0', '0'],
    ],
    3,
    2,
    ['1', '0'],
  )
  assert.equal(h.global.freeRank, 2)
  assert.equal(h.local.kernelSize, '729')
  assert.equal(h.local.cokernelSize, '81')
  assert.equal(h.local.probe.solution, null)
})
test('all small maps agree with exhaustive counts and target membership', () => {
  for (let code = 0; code < 81; code++) {
    const a = [0, 1, 2, 3].map((i) => (Math.floor(code / 3 ** i) % 3) - 1)
    const g = integralModule([a.slice(0, 2).map(String), a.slice(2).map(String)])
    for (const [p, k] of [
      [2, 2],
      [3, 1],
    ]) {
      const q = p ** k
      const apply = (x, y) =>
        [(a[0] * x + a[1] * y + 3 * q) % q, (a[2] * x + a[3] * y + 3 * q) % q].join()
      const image = new Set()
      for (let x = 0; x < q; x++) for (let y = 0; y < q; y++) image.add(apply(x, y))
      const r = localModule(g, p, k, ['1', '2'])
      assert.equal(r.imageSize, String(image.size))
      assert.equal(r.kernelSize, String((q * q) / image.size))
      assert.equal(Boolean(r.probe.solution), image.has('1,2'))
      if (r.probe.solution) assert.equal(apply(...r.probe.solution.map(Number)), '1,2')
      else {
        const [x, y] = r.probe.witness.map(Number),
          d = Number(r.probe.divisor)
        assert.ok(!((x * a[0] + y * a[2]) % d) && !((x * a[1] + y * a[3]) % d))
        assert.ok((x + 2 * y) % d)
      }
      for (const { vector } of r.generators) assert.equal(apply(...vector.map(Number)), '0,0')
    }
  }
})
test('taking cohomology and reducing can differ', () => {
  const d = [['2']]
  const h = integralDegree(1, [], d, 2, 1)
  assert.equal(h.baseChangedSize, '1')
  assert.equal(h.reducedSize, '2')
  assert.deepEqual(integralDegree(1, d, [], 2, 1).torsion, ['2'])
  assert.deepEqual(integralDegree(2, [['-6'], ['4']], [['2', '3']], 2, 1).torsion, ['2'])
  assert.throws(() => integralDegree(1, d, d, 2, 1))
})
