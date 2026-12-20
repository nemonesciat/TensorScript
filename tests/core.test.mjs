import { test } from 'node:test'
import assert from 'node:assert/strict'
import { compile, print, readProgram, evaluate } from '../src/core.ts'

const fixture = `# Noncommuting pair
A = matrix(1,1,0, 0,1,0, 0,0,1)
B = matrix(2,0,0, 0,1,0, 0,0,1)
AB = compose(A,B)
BA = compose(B,A)
assert AB = BA
v = vector(-3,+002,-0) # exact literal
Bv = apply(B,v)
a = apply(A,Bv)
b = apply(AB,v)
assert a = b
difference = sub(AB,BA)
c = apply(difference,v)`

test('ordered composition and true and false checks', () => {
  const { values, checks } = evaluate(compile(fixture))
  assert.deepEqual(checks, [false, true])
  assert.deepEqual(values.a, ['-4', '2', '0'])
  assert.deepEqual(values.c, ['-2', '0', '0'])
  assert.deepEqual(values.AB, ['2', '1', '0', '0', '1', '0', '0', '0', '1'])
})
test('round-trip retains positions, canonicalizes signed literals and comments', () => {
  const ir = compile(fixture.replaceAll('\n', '\r\n'))
  assert.equal(ir.nodes[0].line, 2)
  assert.deepEqual(ir.nodes[4].args, ['-3', '2', '0'])
  const copy = readProgram(JSON.parse(JSON.stringify(ir)))
  assert.deepEqual(compile(print(copy)), ir)
  copy.nodes[0].args[0] = '9'
  assert.equal(ir.nodes[0].args[0], '1')
})
test('integer precision past 2^53 and prototype-shaped names', () => {
  const r = evaluate(
    compile(`constructor = matrix(999999999999,0,0,0,0,0,0,0,0)
toString = vector(999999999999,0,0)
valueOf = apply(constructor,toString)
hasOwnProperty = add(valueOf,valueOf)`),
  )
  assert.equal(r.values.hasOwnProperty[0], String(2n * 999999999999n ** 2n))
})
test('reject invalid source before execution with line diagnostics', () => {
  for (const bad of [
    'v = vector(1,2,3)',
    'q = vector(1,2)',
    'q = matrix(1,2,3)',
    'q = vector(1.2,2,3)',
    'q = vector(1e2,2,3)',
    'q = vector(1234567890123,2,3)',
    'q = vector(1,,3)',
    'q = apply(v,v)',
    'q = compose(v,v)',
    'assert v = missing',
    'q = mystery(v)',
    'q = eval(v)',
    '__proto__ = vector(1,2,3)',
    'assert = vector(1,2,3)',
    'q = add(v,vector(1,2,3))',
    'q = add(v,v) garbage',
  ])
    assert.throws(() => compile('v = vector(0,0,0)\n' + bad), /Line 2/)
  for (const bad of [
    'assert A = v',
    'q = add(A,v)',
    'q = sub(v,A)',
    'q = compose(A,v)',
    'q = apply(A,B)',
  ])
    assert.throws(() => compile(fixture + '\n' + bad), /Line 14/)
})
test('external graphs must be typed, ordered, acyclic and canonical', () => {
  const p = compile(fixture)
  for (const tamper of [
    (x) => (x.format = 'tensorscript/2'),
    (x) => (x.source = ''),
    (x) => (x.nodes[0].kind = 'vector'),
    (x) => (x.nodes[0].args[0] = '01'),
    (x) => (x.nodes[0].args[0] = 1),
    (x) => (x.nodes[1].line = 2),
    (x) => (x.nodes[2].args[0] = 'AB'),
    (x) => (x.nodes[2].args[0] = 'BA'),
    (x) => (x.nodes[1].name = 'A'),
    (x) => (x.checks[0].right = 'c'),
    (x) => (x.checks[0].line = 1),
    (x) => (x.nodes[0].extra = true),
    (x) => x.checks.reverse(),
    (x) => x.nodes[0].args.pop(),
    (x) => (x.nodes[0].op = 'constructor'),
    (x) => (x.nodes[0].line = 2.5),
    (x) => (x.checks[1].line = 2049),
  ]) {
    const copy = structuredClone(p)
    tamper(copy)
    for (const fn of [readProgram, print, evaluate]) assert.throws(() => fn(copy))
  }
})
test('resource limits', () => {
  const def = 'A0 = matrix(999999999999,0,0,0,1,0,0,0,1)'
  const square = Array.from(
    { length: 5 },
    (_, i) => 'A' + (i + 1) + ' = compose(A' + i + ', A' + i + ')',
  )
  assert.throws(() => evaluate(compile([def, ...square].join('\n'))), /Line 6.*256/)
  assert.throws(() => compile(def + '\nassert A0 = A0'.repeat(21)), /20 assertions/)
  assert.throws(
    () => compile(Array.from({ length: 41 }, (_, i) => 'X' + i + ' = vector(0,0,0)').join('\n')),
    /40 definitions/,
  )
  assert.throws(() => compile('\n'.repeat(2048) + def), /2048/)
  assert.throws(() => compile('#'.repeat(32769)), /32768/)
  assert.throws(() => compile('# only a comment'))
})
