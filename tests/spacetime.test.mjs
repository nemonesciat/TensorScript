import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spacetime, metricAt, radialCone } from '../src/fields/spacetime.ts'
import { radialAlgebra } from '../src/fields/radial.ts'
import { spacetimeExamples as examples } from '../src/spacetime-examples.ts'
import { mathIR, readIR } from '../src/ir.ts'

test('spherical Einstein tensor and regular null directions', () => {
  examples.forEach((source, i) => {
    assert.equal(
      readFileSync('examples/spacetime-' + (i + 1) + '.tsr', 'utf8')
        .trim()
        .replaceAll('\r', ''),
      source,
    )
    assert.equal(spacetime(source).symbolic.divergence, '0')
  })
  assert.equal(radialAlgebra('1-2*M/r').vacuum, true)
  assert.equal(radialAlgebra('1-2*M/r+M^2/r^2').radial, '-M^2/r^4')
  assert.equal(radialAlgebra('1-2*M/r+M^2/r^2').scalar, '0')
  assert.match(radialAlgebra('a(r)').second, /a''/)
  assert.equal(radialAlgebra('sin(r)+exp(r)').divergence, '0')
  assert.equal(metricAt('1-2*M/r', 1, 2).kretschmann, 48 / 64)
  for (const f of [-1, 0, 0.5, 1, 2, 3])
    for (const [x, t] of radialCone(f, true))
      assert.equal(Math.abs(-f * t * t + 2 * (1 - f) * x * t + (2 - f) * x * x), 0)
})
test('equatorial geodesics and cutoff', () => {
  const run = (i) => spacetime(examples[i]).orbit
  assert.match(run(1).stop, /cutoff/)
  for (const i of [2, 3]) {
    const o = run(i)
    assert.equal(o.samples.length, 1001)
    assert.ok(o.samples.every((s) => Math.abs(s.r - (i === 2 ? 3 : 8)) < 1e-9))
  }
  for (const s of run(4).samples) assert.ok(Math.abs(s.r * Math.sin(s.phi) - s.lambda / 2) < 1e-7)
  assert.ok(run(0).drift < 1e-8)
  assert.throws(() => spacetime(examples[0].replace('12,', '2,')))
  assert.throws(() => spacetime(examples[0].replace('1000', '1.5')))
  assert.throws(() => spacetime(examples[0].replace('1-2*M/r', 'a(r)')))
  const ir = mathIR(examples[0])
  assert.deepEqual(readIR(ir), ir)
  ir.symbolic.first = '0'
  assert.throws(() => readIR(ir))
})
