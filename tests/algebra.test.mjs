import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compile, evaluate } from '../src/core.ts'
import { algebra } from '../src/algebra.ts'
import { algebraExamples } from '../src/algebra-examples.ts'
const run = (s) => algebra(compile(s))
for (const [i, s] of algebraExamples.entries())
  test('polynomial workshop ' + (i + 1), () => {
    assert.equal(
      readFileSync('examples/algebra-' + (i + 1) + '.tsr', 'utf8').replaceAll('\r', ''),
      s,
    )
    assert.equal(run(s).checks[0].closed, true)
    const challenge = i ? s.replace('V = 4', 'V = 3') : s.replace('assume symmetric(S,1,2)', '')
    assert.equal(run(challenge).checks[0].residual[0].terms, [6, 12, 72][i])
  })
test('signed orbits and invalid assumptions', () => {
  const head =
    'space V = 3\nsymbol A : [V V V]\nassume antisymmetric(A,1,2)\nassume antisymmetric(A,2,3)\n'
  const a = run(head).nodes[0].components
  assert.equal(a[5].text, 'A[1,2,3]')
  assert.equal(a[21].text, '-A[1,2,3]')
  assert.equal(a[3].text, '0')
  assert.throws(() => run(head.replace('[V V V]', '[V* V V]')), /variance/)
  assert.throws(() => run(head.replace('2,3', '2,4')), /distinct/)
})
test('slot order agrees with exact substitution on every coordinate', () => {
  const source =
    'space V = 2\nsymbol A : End(V)\nsymbol v : V\nw = apply(A,v)\nq = A[^i,_j] v[^j] -> ^i\nprove w = q'
  const r = run(source)
  assert.ok(r.checks[0].closed)
  assert.equal(r.nodes[2].components[1].text, 'A[2,1]*v[1] + A[2,2]*v[2]')
  assert.deepEqual(
    evaluate(
      compile(
        source
          .replace('symbol A : End(V)', 'A : V -> V = matrix(2,3,5,7)')
          .replace('symbol v : V', 'v : V = vector(11,13)')
          .replace('prove', 'assert'),
      ),
    ).values.q,
    ['61', '146'],
  )
})
test('noncommuting maps, scalar symbols and expansion bounds', () => {
  assert.equal(
    run('space V = 2\nsymbol A,B : End(V)\nX = compose(A,B)\nY = compose(B,A)\nprove X = Y')
      .checks[0].closed,
    false,
  )
  const lines = ['space V = 2', 'symbol x : Int']
  for (let i = 0, a = 'x'; i < 12; i++) {
    lines.push('v' + i + ' = mul(' + a + ',' + a + ')')
    a = 'v' + i
  }
  assert.throws(() => run(lines.join('\n')), /length limit/)
})
