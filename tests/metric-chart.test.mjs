import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { metricExamples } from '../src/metric-examples.ts'
import { metricGeometry } from '../src/fields/metric-chart.ts'
import { geometry } from '../src/fields/geometry.ts'
import { mathIR, readIR } from '../src/ir.ts'

for (const [i, e] of metricExamples.entries())
  test('symbolic geometry vs frame · ' + e.title, () => {
    const s = e.source
    assert.equal(
      s,
      readFileSync('examples/metric-chart-' + (i + 1) + '.tsr', 'utf8').replaceAll('\r', ''),
    )
    const ir = mathIR(s)
    assert.equal(ir.mode, 'metric')
    assert.ok(ir.compatible && ir.closed && ir.contracted)
    assert.deepEqual(readIR(ir), ir)
    ir.closed = false
    assert.throws(() => readIR(ir), /disagrees/)
    for (const v of [1, 2, -3]) {
      const point = ir.vars.map(() => v)
      const r = metricGeometry(s, point)
      const frame = geometry(
        'frame ' +
          r.chart +
          '(' +
          r.vars +
          ') +\ng = metric(' +
          r.chart +
          '; ' +
          point +
          '; ' +
          r.entries +
          ')\ninv = inverse(g)\nGamma = connection(g)\nR = riemann(Gamma)\nRic = contract(R,1,3)\nmixed = raise(Ric,g,1)\nS = contract(mixed,1,2)\nG = einstein(Ric,g,S)',
      )
      for (const [a, b] of [
        [0, 0],
        [1, 1],
        [2, 2],
        [4, 3],
        [5, 4],
        [6, 6],
        [7, 7],
      ]) {
        const ref = frame.nodes[b].data,
          values = r.nodes[a].values
        assert.equal(ref.length, values.length)
        values.forEach((q, k) => {
          const [x, y = 1] = q.split('/').map(Number)
          assert.ok(
            Math.abs(x / y - ref[k]) < 1e-8 * Math.max(1, Math.abs(ref[k])),
            r.nodes[a].name + ' ' + k + ' ' + q + ' ' + ref[k],
          )
        })
      }
    }
  })
test('Einstein cancellation and Ricci control', () => {
  const { source } = metricExamples[0]
  const r = metricGeometry(source, [2, 0, 0, 0])
  assert.equal(r.determinant, '-t^6')
  assert.deepEqual(r.parts[0], ['6/t^3', '-9/t^3', '3/t^3'])
  assert.deepEqual(r.samples[0], ['3/4', '-9/8', '3/8'])
  assert.deepEqual(r.nodes[6].components, ['6/t^2'])
  assert.deepEqual(r.ricciDivergence, r.halfGradient)
  const ric = metricGeometry(source.replace('einstein', 'ricci'))
  assert.equal(ric.closed, false)
  assert.equal(ric.nodes.at(-1).components[0], '-6/t^3')
  assert.throws(() => metricGeometry(source, [0, 0, 0, 0]), /det g/)
})
test('fourth coordinate and mixed polynomials affect curvature', () => {
  const r = metricGeometry(
    'metricChart Q(x,y,z,t)\ng = metric(Q; t^2,0,0,0,0,t^2,0,0,0,0,t^2,0,0,0,0,-1)\nG = einstein(g)\nprove divergence(G) = zero',
  )
  assert.equal(r.ricciDivergence[3], '-6/t^3')
  const s = metricGeometry(
    'metricChart P(x,y,z)\ng = metric(P; 1,0,0,0,1,0,0,0,1+x*y)\nG = einstein(g)\nprove divergence(G) = zero',
  )
  assert.ok(s.compatible && s.contracted && s.closed)
  assert.ok(s.halfGradient.some((x) => x !== '0'))
})
test('reject malformed goals and singular or asymmetric metrics', () => {
  const s = metricExamples[2].source
  assert.throws(() => metricGeometry(s.replace('u^4', '0')), /identically/)
  assert.throws(() => metricGeometry(s.replace('1,0', '1,2')), /symmetric/)
  assert.throws(() => metricGeometry(s.replace('divergence(G)', 'divergence(g)')), /Finish/)
  assert.throws(() => metricGeometry(s.replace('u^4', 'w')), /token/)
  assert.throws(() => metricGeometry(s.replace('u^4', 'u^12')), /degree/)
})
