import { domains } from '../src/language/domains.ts'
import { exampleFor } from '../src/language/imports.ts'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { compile } from '../src/core.ts'
import { emitLean } from '../src/lean.ts'

const sample = `theorem = matrix(1,2,0,0,1,0,0,0,1)
B = matrix(1,0,0,3,1,0,0,0,1)
v = vector(2,-1,1)
C = compose(theorem,B)
w = apply(C,v)
expected = vector(12,5,1)
plus = add(C,B)
minus = sub(plus,B)
u = apply(B,v)
sum = add(w,u)
diff = sub(sum,u)
assert minus = C
assert diff = w
assert w = expected`

test('Lean uses fresh identifiers and emits obligations rather than evaluator results', () => {
  const program = compile(sample)
  const output = emitLean(program)
  assert.match(output, /def n3 : Mat := compose n0 n1/)
  assert.match(output, /theorem claim3 : n4 = n5 := by decide/)
  assert.doesNotMatch(output, /\b(sorry|axiom|native_decide)\b/)
  program.nodes[0].args[0] = '1\nend TensorScript'
  assert.throws(() => emitLean(program))
})

test(
  'Lean accepts valid claims and rejects a changed component',
  { skip: !process.env.LEAN_BIN },
  () => {
    function check(source) {
      const proc = spawnSync(process.env.LEAN_BIN, ['--stdin'], {
        input: emitLean(compile(source)),
        encoding: 'utf8',
        timeout: 30000,
        windowsHide: true,
      })
      if (proc.error) throw proc.error
      return { code: proc.status, message: proc.stdout + proc.stderr }
    }
    for (const name of [
      'pullback',
      'trace',
      'functions',
      'volume',
      'metric',
      'curvature',
      'triangle',
      'ricci',
    ]) {
      const source = readFileSync('examples/' + name + '.tsr', 'utf8')
      const checked = check(source)
      assert.equal(checked.code, 0, checked.message)
    }
    for (const entry of domains) {
      const result = check(exampleFor(entry))
      assert.equal(result.code, 0, entry.id + ' ' + result.message)
    }
    const changed = check(
      readFileSync('examples/pullback.tsr', 'utf8').replace(
        'assert left = right',
        'wrong = scalar(10)\nassert left = wrong',
      ),
    )
    assert.equal(changed.code, 1)
    assert.match(changed.message, /decide/)
    const ok = check(sample)
    assert.equal(ok.code, 0, ok.message)
    const bad = check(sample.replace('12,5,1', '11,5,1'))
    assert.equal(bad.code, 1, bad.message)
    assert.match(bad.message, /decide/)
  },
)

test('distribute export matches the example', () => {
  const read = (path) =>
    readFileSync(new URL('../' + path, import.meta.url), 'utf8').replaceAll('\r\n', '\n')
  for (const file of ['distribute', 'pullback', 'functions'])
    assert.equal(
      emitLean(compile(read('examples/' + file + '.tsr'))),
      read('lean/' + file + '.lean'),
    )
})

test(
  'Lean checks the optimal rewrite path and its two lower bounds',
  { skip: !process.env.LEAN_BIN },
  () => {
    const r = spawnSync(process.env.LEAN_BIN, ['lean/ProofPath.lean'], { encoding: 'utf8' })
    assert.equal(r.status, 0, r.stdout + r.stderr)
  },
)
