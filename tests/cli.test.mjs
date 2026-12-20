import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { example, workbench } from '../src/bridge.ts'
import { compile, evaluate } from '../src/core.ts'
const call = (input, mode, ...args) =>
  spawnSync(process.execPath, ['--experimental-strip-types', 'src/cli.mjs', mode, '-', ...args], {
    input,
    encoding: 'utf8',
  })
test('examples and exact opening result', () => {
  for (const file of ['distribute', 'change-order', 'jacobi']) {
    const program = compile(readFileSync('examples/' + file + '.tsr', 'utf8'))
    assert(evaluate(program).checks.every(Boolean))
    assert(workbench(program).length > 0)
  }
  const result = call(example, 'run')
  assert.equal(result.status, 0)
  assert.deepEqual(JSON.parse(result.stdout).values.right, ['3', '3', '9'])
})
test('machine round trip and bounded translation', () => {
  const ir = call(example, 'json')
  assert.deepEqual(compile(call(ir.stdout, 'source').stdout), compile(example))
  assert.match(call(example, 'lean').stdout, /theorem claim1/)
  assert.match(call(example, 'workbench').stdout, /plus\(/)
  const program = compile(
    'M = matrix(999999999999,-999999999999,0,0,0,0,0,0,0)\nx = vector(999999999999,999999999999,0)\ny = apply(M,x)',
  )
  assert.equal(evaluate(program).values.y[0], '0')
  assert.throws(() => workbench(program), /exact Workbench range/)
})
test('failed check, invalid program and trace', () => {
  const report = call(example.replace('add(Ax,Bx)', 'sub(Ax,Bx)'), 'check')
  assert.equal(report.status, 1)
  assert.match(report.stdout, /component 1 differs/)
  const invalid = call('z = apply(x,y)', 'run')
  assert.equal(invalid.status, 2)
  assert.match(invalid.stderr, /Line 1/)
  const debug = call(example, 'debug', 'left')
  assert.match(debug.stdout, /sum : map/)
  assert.doesNotMatch(debug.stdout, /Ax : vector/)
})
