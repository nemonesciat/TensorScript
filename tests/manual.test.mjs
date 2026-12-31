import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compile, evaluate } from '../src/core.ts'
import { algebra } from '../src/algebra.ts'
import { mathIR } from '../src/ir.ts'
import { offsets } from '../src/language/wire.ts'

const read = (path) =>
  readFileSync(new URL('../' + path, import.meta.url), 'utf8').replaceAll('\r\n', '\n')
const manual = read('MANUAL.md')
const blocks = manual
  .split('```text\n')
  .slice(1)
  .map((b) => b.split('```')[0].trim())
const [source] = blocks

test('Manual examples and the effect of a false assertion', () => {
  assert.equal(blocks.length, 4)
  for (const s of blocks) {
    const { checks } = evaluate(compile(s))
    assert.ok(checks.length && checks.every(Boolean))
  }
  assert.equal(source, read('examples/manual-composition.tsr').trim())
  const { values } = evaluate(compile(source))
  assert.deepEqual(values.y, ['4', '1', '1'])
  assert.deepEqual(values.C, ['0', '5', '-2', '7'])
  for (const key of ['z', 'w', 'direct']) assert.deepEqual(values[key], ['5', '3'])
  assert.equal(Object.values(values).flat().length, 29)
  assert.deepEqual(evaluate(compile(source.replace('vector(5,3)', 'vector(5,4)'))).checks, [
    true,
    true,
    false,
  ])
})

test('Manual wire and products in the second coordinate', () => {
  const wire = JSON.parse(JSON.stringify(mathIR(source))).nodes.find(
    (n) => n.name === 'direct',
  ).wire
  assert.deepEqual(wire, JSON.parse(manual.split('```json\n')[1].split('```')[0]))
  const rows = [...offsets(wire, 1)]
  assert.deepEqual(rows[4], [5, 4, 0])
  const { B, A, x } = evaluate(compile(source)).values
  assert.deepEqual(
    rows.map(([i, j, k]) => Number(B[i]) * Number(A[j]) * Number(x[k]) || 0),
    [0, 0, 0, 1, -4, 6],
  )
})

test('Both map composition identities close in the symbolic example', () => {
  const { checks } = algebra(compile(read('examples/manual-composition-symbolic.tsr')))
  assert.equal(checks.length, 2)
  for (const check of checks) {
    assert.ok(check.closed)
    assert.deepEqual(
      check.residual.map((x) => x.text),
      ['0', '0'],
    )
  }
})

test('Three routes agree with coordinate arithmetic for dimensions 1 through 8', () => {
  const routes = source.split('\n').slice(6, 11)
  const data = (n, seed) =>
    Array.from({ length: n }, (_, i) => ((i * i + seed * i + seed) % 11) - 5)
  for (let a = 1; a <= 8; a++)
    for (let b = 1; b <= 8; b++)
      for (let c = 1; c <= 8; c++) {
        const A = data(a * b, 3),
          B = data(b * c, 7),
          x = data(a, 2)
        const s = [
          'space U = ' + a,
          'space V = ' + b,
          'space W = ' + c,
          'A : U -> V = matrix(' + A + ')',
          'B : V -> W = matrix(' + B + ')',
          'x : U = vector(' + x + ')',
          ...routes,
        ].join('\n')
        const expected = Array(c).fill(0)
        for (let i = 0; i < c; i++)
          for (let j = 0; j < b; j++)
            for (let k = 0; k < a; k++) expected[i] += B[i * b + j] * A[j * a + k] * x[k]
        const { values } = evaluate(compile(s))
        for (const key of ['z', 'w', 'direct'])
          assert.deepEqual(values[key], expected.map(String), s)
      }
})
