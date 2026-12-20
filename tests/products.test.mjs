import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { compile, evaluate, print, readProgram } from '../src/core.ts'
import { workbench } from '../src/bridge.ts'
const source = readFileSync('examples/probe.tsr', 'utf8')
test('products retain field provenance across calls and graph interchange', () => {
  const program = compile(source + '\nsecond = Measure(y,f)')
  const p = readProgram(JSON.parse(JSON.stringify(program)))
  assert.equal(print(p).trim(), (source + '\nsecond = Measure(y,f)').trim())
  const r = evaluate(p)
  assert.deepEqual(r.values['value.local.point'], ['2', '3'])
  assert.deepEqual(r.values.second, ['5'])
  assert.deepEqual(r.checks, [true])
  assert.match(workbench(p), /pair/)
  const raw = structuredClone(p)
  raw.nodes.find((n) => n.name === 'y').args = ['f']
  assert.throws(() => readProgram(raw), /differs/)
})
test('structures reject wrong field types, duplicates, hidden locals and unrelated spaces', () => {
  for (const broken of [
    source.replace('Probe(x,f)', 'Probe(f,x)'),
    source.replace('Probe(x,f)', 'Probe(x)'),
    source.replace('form : V*', 'point : V*'),
    source.replace('sample.point', 'local.point'),
    source.replace('sample.point', 'sample.typo'),
    source.replace('sample.point', 'sample.form'),
    source
      .replace('structure Probe', 'space W = 2\nstructure Probe')
      .replace('point : V', 'point : W'),
    source + '\nsample = Probe(x,f)',
    source + '\nbad = value.local.point',
    source + '\nbad = pair(f,sample)',
  ])
    assert.throws(() => compile(broken))
})

test('only public fields can be used as inline arguments', () => {
  const p = compile(
    source + '\nr = Measure(sample.point,sample.form)\ns = pair(sample.form,sample.point)',
  )
  assert.deepEqual(evaluate(p).values.r, ['5'])
  assert.deepEqual(evaluate(p).values.s, ['5'])
  assert.throws(() => compile(source + '\nr = Measure(value.p,f)'))
})
