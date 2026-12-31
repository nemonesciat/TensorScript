import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compile, evaluate } from '../src/core.ts'
import { integerInput } from '../src/module-input.ts'
import { arithmetic } from '../src/arithmetic.ts'
import { linearCertificate, replayLinear } from '../src/proofs/linear-certificate.ts'
import { theoryDependencies } from '../src/proofs/theories.ts'
import { metricGeometry } from '../src/fields/metric-chart.ts'
import { sampleField, compileFields } from '../src/fields/calculus.ts'

const read = (p) =>
  readFileSync(new URL('../' + p, import.meta.url), 'utf8')
    .replaceAll('\r\n', '\n')
    .trim()
const files = [
  'manual-rational.tsr',
  'manual-lattice.tsr',
  'field-hessian.tsr',
  'manual-polar.tsr',
  'audit.theory',
].map((p) => read('examples/' + p))
const [rat, int, field, polar, audit] = files
const { matrix, target } = integerInput(int, 'A', 'b')
test('Volume II listings match the executable sources', () => {
  const blocks = [...read('MANUAL-II.md').matchAll(/```(?:tsr|text)\n([\s\S]*?)\n```/g)].map(
    (m) => m[1],
  )
  assert.deepEqual(blocks.slice(0, 4), files.slice(0, 4))
  assert.equal(blocks.length, 5)
  assert.ok(audit.includes(blocks[4]))
})
test('Exact rational solution survives replay and rejects a changed component', () => {
  const c = linearCertificate(rat, 'A', 'b')
  const { report } = replayLinear(rat, JSON.parse(JSON.stringify(c)))
  assert.equal(report.rank, 2)
  assert.deepEqual(report.solution, { status: 'unique', particular: ['0', '1/2'] })
  c.report.solution.particular[1] = '1'
  assert.throws(() => replayLinear(rat, c), /Invalid linear certificate/)
})
test('Direct enumeration confirms image, kernel and target fibres', () => {
  for (const [p, k, size, count] of [
    [2, 1, 2, 2],
    [2, 2, 4, 0],
    [2, 3, 4, 0],
    [3, 1, 1, 1],
  ]) {
    const q = p ** k
    const { local, global } = arithmetic(matrix, p, k, target)
    assert.deepEqual(global.factors, ['1', '4'])
    assert.equal(local.probe.integral, false)
    const image = new Set(),
      fibre = []
    let kernel = 0
    for (let x = 0; x < q; x++)
      for (let y = 0; y < q; y++) {
        const z = (4 * y) % q
        image.add(x + ',' + z)
        if (!x && !z) kernel++
        if (!x && z === 2 % q) fibre.push([String(x), String(y)])
      }
    assert.equal(kernel, size)
    assert.equal(fibre.length, count)
    assert.equal(String(kernel), local.kernelSize)
    assert.equal(String(image.size), local.imageSize)
    if (count) assert.ok(fibre.some((v) => v.join() === local.probe.solution.join()))
    else assert.equal(local.probe.solution, null)
  }
})
test('The obstruction uses the target position as well as the Smith factors', () => {
  const {
    local: { probe },
  } = arithmetic(matrix, 2, 3, target)
  assert.deepEqual(probe, {
    integral: false,
    solution: null,
    divisor: '4',
    witness: ['0', '1'],
    residue: '2',
  })
  const dot = (v) => v.reduce((s, x, i) => s + Number(x) * Number(probe.witness[i]), 0)
  for (const j of [0, 1]) assert.equal(dot(matrix.map((row) => row[j])) % 4, 0)
  assert.equal(dot(target) % 4, 2)
  const swapped = arithmetic([...matrix].reverse(), 2, 3, target)
  assert.deepEqual(swapped.global.factors, ['1', '4'])
  assert.equal(swapped.local.probe.integral, true)
})
test('Exact field identities and the cubic sampling discrepancy', () => {
  const f = compileFields(field)
  assert.deepEqual(
    f.checks.map((c) => c.pass),
    [true, true, true],
  )
  const point = [2, 0, 0]
  for (const h of [1, 0.5, 0.25])
    assert.deepEqual(sampleField(f, 'G', point, h), {
      values: [12, 2, 0],
      slopes: [12 + h * h, 2, 0],
      errors: [h * h, 0, 0],
    })
  assert.throws(() => sampleField(f, 'G', point, Number.MIN_VALUE), /too small/)
})
test('Specialization preserves the point matrix but loses its derivatives', () => {
  const m = metricGeometry(polar, [2, 0])
  assert.ok(m.compatible && m.contracted && m.closed)
  assert.equal(m.determinant, 'r^2')
  const node = (name) => m.nodes.find((n) => n.name === name)
  for (const s of [rat, int]) {
    const r = evaluate(compile(s))
    assert.ok(r.checks.every(Boolean))
    assert.deepEqual(r.values.A, node('g').values)
    assert.deepEqual(r.values.b, ['0', '2'])
  }
  assert.deepEqual(node('inverse').values, ['1', '0', '0', '1/4'])
  assert.deepEqual(node('Γ').values, ['0', '0', '0', '-2', '0', '1/2', '1/2', '0'])
  assert.deepEqual(node('Riemann').components, Array(16).fill('0'))
  const constant = metricGeometry(polar.replace('r^2', '4'), [2, 0])
  assert.deepEqual(constant.nodes.find((n) => n.name === 'Γ').values, Array(8).fill('0'))
  assert.throws(() => metricGeometry(polar, [0, 0]), /det g = 0/)
})
test('A cited premise can cancel from a derivation', () => {
  const echo = theoryDependencies(audit, 'Audit.echo')
  const cancel = theoryDependencies(audit, 'Audit.cancel')
  assert.deepEqual(
    echo.steps.map((x) => x.id),
    ['Audit.swap', 'Audit.bridge', 'Audit.echo'],
  )
  assert.deepEqual(echo.required, ['Audit.swap'])
  assert.deepEqual(cancel.required, echo.required)
  assert.equal(echo.audit.withoutCitations, 'unresolved')
  assert.equal(cancel.audit.withoutCitations, 'normalize')
})
