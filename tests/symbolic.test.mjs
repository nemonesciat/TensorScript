import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compile, evaluate, readProgram, print } from '../src/core.ts'
import { derive, normalText } from '../src/symbolic.ts'
import { emitLean } from '../src/lean.ts'
const read = (id) => readFileSync('examples/symbolic-' + id + '.tsr', 'utf8')
const jacobi = read('jacobi')
const calc = (src) => derive(compile(src)).at(-1)
const head = 'space V = 2\nsymbol A, B : End(V)\n'

test('Jacobi replays twelve terms exactly once in opposite ordered pairs', () => {
  const p = compile(jacobi)
  const d = derive(readProgram(JSON.parse(JSON.stringify(p))))
  assert.equal(print(p), jacobi)
  assert.deepEqual(
    d.map((s) => s.action),
    ['expand', 'simplify', 'prove'],
  )
  const { pairs, terms, normal } = d[2]
  assert.equal(terms.length, 12)
  assert.equal(pairs.length, 6)
  assert.equal(new Set(pairs.flat()).size, 12)
  for (const [a, b] of pairs) {
    assert.deepEqual(terms[a].word, terms[b].word)
    assert.equal(terms[a].sign, -terms[b].sign)
    assert.ok(terms[a].path.every((name) => p.nodes.some((n) => n.name === name)))
  }
  assert.deepEqual(normal, [])
  assert.equal(normalText(d[2]), '0')
  assert.equal(calc(read('leibniz')).pairs.length, 3)
})
test('altering a bracket breaks the proof, order is not commutative', () => {
  const d = calc(jacobi.replace('sub(', 'add('))
  assert.ok(d.normal.length)
  assert.equal(d.pairs.length, 0)
  assert.equal(calc(head + 'x = sub(compose(A,B),compose(B,A))\nprove x = zero').normal.length, 2)
  assert.equal(normalText(calc(head + 'x = add(A,A)\nsimplify x')), '2 · A')
  assert.equal(normalText(calc(head + 'x = compose(identity(V),A)\nprove x = A')), '0')
})
test('rectangular paths respect domains and compositions', () => {
  const s =
    'space U = 2\nspace V = 2\nsymbol A, B : U -> V\nsymbol C : V -> U\nx = compose(C,add(A,B))\ny = add(compose(C,A),compose(C,B))\nprove x = y'
  assert.deepEqual(calc(s).normal, [])
  assert.throws(() => compile(s.replace('prove x = y', 'prove x = A')), /matching/)
  assert.throws(() => compile(s.replace('compose(C,A)', 'compose(A,A)')), /contract/)
})
test('no numerical or proof fallback and no trusted JSON evidence', () => {
  const p = compile(jacobi)
  assert.throws(() => evaluate(p), /Formal/)
  assert.throws(() => emitLean(p), /Formal/)
  p.nodes.at(-1).op = 'sub'
  assert.throws(() => derive(p), /differs/)
  assert.throws(() => calc(head + 't = trace(A)'), /Unsupported/)
  assert.throws(() => calc(head + 'q = divide(A,B)'), /Unknown/)
  assert.throws(() => calc(head + 'x = matrix(1,2,3,4)'), /type/)
  assert.throws(() => compile(head + 'symbol A : V -> V'), /already/)
})
test('exponential expansions fail within the term budget', () => {
  let s = head + 'a0 = add(A,B)'
  for (let i = 1; i < 9; i++) s += '\na' + i + ' = compose(a' + (i - 1) + ',a' + (i - 1) + ')'
  assert.throws(() => calc(s), /expansion limit/)
})
test('zero cannot be rebound after a proof request', () =>
  assert.throws(() => calc(head + 'prove A = zero\nsymbol zero : End(V)'), /reserved/))
