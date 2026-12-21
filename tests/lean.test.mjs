import { theoremProgram } from '../src/proofs/theorems.ts'
import { bianchiProof, bianchiLean } from '../src/proofs/bianchi.ts'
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

const loadProof = (f) => readFileSync(f, 'utf8').replaceAll('\r\n', '\n')
const chart = loadProof('examples/connection-1.tsr')
const core = loadProof('lean/Bianchi.lean')
const certificate = loadProof('lean/FirstBianchi.lean')
const renamed = chart.replaceAll('_b', '_i').replaceAll('Rbcd', 'First')
test('Bianchi pairs partition the expansion and reproduce the standalone certificate', () => {
  const proof = bianchiProof(chart)
  assert.equal(proof.terms.length, 12)
  assert.deepEqual(
    proof.pairs.flatMap((p) => [p.positive, p.negative]).sort(),
    proof.terms.map((t) => t.id).sort(),
  )
  assert.equal(proof.pairs.filter((p) => p.lemma === 'productSym').length, 3)
  assert.equal(bianchiLean(chart, core), certificate)
  assert.equal(bianchiProof(renamed).indices[1], 'i')
  for (const invalid of [
    chart.replace('assume torsionFree(A)', ''),
    chart.replace(' + ', ' - '),
    chart.replace('_c,_d', '_d,_c'),
    chart.replace('prove', 'assume commuting(A)\nprove'),
    chart.replaceAll('_b', '_m0'),
  ])
    assert.throws(() => bianchiLean(invalid, core))
})

test(
  'Lean independently accepts the cyclic proof and rejects changed source and signs',
  { skip: !process.env.LEAN_BIN },
  () => {
    const check = (input) =>
      spawnSync(process.env.LEAN_BIN, ['--stdin'], { input, encoding: 'utf8' })
    for (const s of [certificate, bianchiLean(renamed, core)]) {
      const result = check(s)
      assert.equal(result.status, 0, result.stdout + result.stderr)
      assert.match(result.stdout, /Exported.checked.*depends on axioms/)
      assert.doesNotMatch(result.stdout, /sorryAx|native_decide/)
    }
    const bad = certificate
      .replace('prove Rbcd +', 'prove Rbcd -')
      .replace(' x -\n    Δ', ' x +\n    Δ')
    const result = check(bad)
    assert.equal(result.status, 1, result.stdout)
    assert.ok((result.stdout.match(/error:/g) || []).length >= 2, result.stdout)
  },
)

const modular = loadProof('examples/second-bianchi.thm')
const direct = loadProof('examples/second-bianchi-direct.thm')
const unrelated = [
  'lemma distribute(a:R,b:R,c:R) : a*(b+c) = a*b + a*c',
  '  normalize',
  'theorem reverse(x:R,y:R) : (x*y)*x + (x*y)*y = (x*y)*(x+y)',
  '  use -distribute(x*y,x,y)',
  '  sum',
].join('\n')
test('typed lemmas substitute expressions, preserve order and propagate assumptions', () => {
  const { report } = theoremProgram(modular)
  assert.equal(theoremProgram(unrelated).report.proof[1].uses[0].reverse, true)
  assert.deepEqual(
    report.proof.filter((p) => p.assumptions.includes('Commutes')).map((p) => p.name),
    ['mixedCycle', 'secondBianchi'],
  )
  assert.deepEqual(report.proof[0].assumptions, ['Ring'])
  assert.ok(!report.targets.find((p) => p.name === 'probe').dependencies.includes('mixedCycle'))
  const cost = (p) => {
    const t = theoremProgram(p).report.targets.find((t) => t.name === 'secondBianchi')
    return [t.peakTerms, t.totalTerms, t.applications]
  }
  assert.deepEqual(cost(modular), [28, 106, 7])
  assert.deepEqual(cost(direct), [42, 42, 0])
  for (const bad of [
    direct.replace('assume commuting', ''),
    modular.replace('assume commuting\n  use', 'use'),
    modular.replace('use jacobi(x,y,z)', 'use jacobi(i,y,z)'),
    modular.replace('use jacobi(x,y,z)', 'use jacobi(z,y,x)'),
    modular.replace('use jacobi(x,y,z)', 'use future(x,y,z)'),
    modular.replace('use linearCycle(i,j,k,x,y,z)', ''),
    direct.replace('+ br(x,t)', '- br(x,t)'),
    'theorem wrong(x:R,y:R) : x*y = y*x\n normalize',
    'theorem loop(x:R) : x = 0\n use loop(x)\n sum',
    'theorem wrong(x:R,x:R) : x = 0\n normalize',
    unrelated.replace('-distribute', 'distribute'),
  ])
    assert.throws(() => theoremProgram(bad))
})
test('the standalone second Bianchi files match their programs', () => {
  assert.equal(theoremProgram(modular).lean, loadProof('lean/SecondBianchi.lean'))
  assert.equal(theoremProgram(direct).lean, loadProof('lean/SecondBianchiDirect.lean'))
})
test(
  'Lean rechecks direct and modular proofs, defect and probe',
  { skip: !process.env.LEAN_BIN },
  () => {
    const run = (input) => spawnSync(process.env.LEAN_BIN, ['--stdin'], { input, encoding: 'utf8' })
    for (const src of [direct, modular, unrelated]) {
      const r = run(theoremProgram(src).lean)
      assert.equal(r.status, 0, r.stdout + r.stderr)
      assert.match(r.stdout, /depends on axioms/)
      assert.doesNotMatch(r.stdout, /sorryAx|native_decide/)
    }
    const changed = theoremProgram(direct).lean.replace(' + (ts_br v_x v_t)', ' - (ts_br v_x v_t)')
    assert.equal(run(changed).status, 1)
  },
)

test('the theorem tutorial runs and the matrix probe detects noncommutation', () => {
  const tutorial = loadProof('tools/wiki/Theorem-Language.md').split('\x60\x60\x60')[1]
  assert.deepEqual(
    theoremProgram(tutorial).report.targets.map((t) => t.name),
    ['twoRows', 'reverse'],
  )
  const sub = (a, b) => a.map((x, i) => x - b[i])
  const mul = (a, b) =>
    [0, 1, 2, 3].map((i) => a[i & 2] * b[i & 1] + a[(i & 2) + 1] * b[(i & 1) + 2])
  const br = (a, b) => sub(mul(a, b), mul(b, a))
  const z = [0, 1, 0, 0],
    i = (t) => br(z, t),
    j = (t) => br([0, 0, 1, 0], t)
  assert.deepEqual(sub(i(j(z)), j(i(z))), [0, 2, 0, 0])
})

test(
  'Lean checks indexed reconstruction, ambiguity and binary witnesses',
  { skip: !process.env.LEAN_BIN },
  () => {
    for (const name of ['Reconstruction', 'Observation']) {
      const r = spawnSync(process.env.LEAN_BIN, ['lean/' + name + '.lean'], { encoding: 'utf8' })
      assert.equal(r.status, 0, r.stdout + r.stderr)
      assert.doesNotMatch(r.stdout, /sorryAx|native_decide/)
    }
  },
)

test('affine order and residual identities match the standalone artifact', () => {
  const proof = theoremProgram(loadProof('examples/schedule.thm'))
  assert.equal(proof.lean, loadProof('lean/Schedule.lean'))
  assert.throws(() => theoremProgram(proof.report.source.replace('b*u-u*a', 'u*a-b*u')))
  assert.throws(() => theoremProgram(proof.report.source.replace('p-a*p', 'p-p*a')))
  assert.throws(() => theoremProgram(proof.report.source.replace('c*a-a*c', 'a*c-c*a')))
  assert.throws(() => theoremProgram(proof.report.source.replace('t*u + m', 'u*t + m')))
})

test('Lean checks affine swaps and both residuals', { skip: !process.env.LEAN_BIN }, () => {
  const r = spawnSync(process.env.LEAN_BIN, ['lean/Schedule.lean'], { encoding: 'utf8' })
  assert.equal(r.status, 0, r.stdout + r.stderr)
  assert.doesNotMatch(r.stdout, /sorryAx|native_decide/)
})

test('arithmetic realization readout and leakage', () => {
  const proof = theoremProgram(loadProof('examples/realization.thm'))
  assert.throws(() =>
    theoremProgram(
      proof.report.source.replace('afterTurn(a:R,b:R) = b-a', 'afterTurn(a:R,b:R) = b+a'),
    ),
  )
  assert.throws(() => theoremProgram(proof.report.source.replace('b*a*b+b*b*a', 'b*a*b+b*a*b')))
  assert.throws(() => theoremProgram(proof.report.source.replace('h+p*p', 'h-p*p')))
  assert.throws(() => theoremProgram(proof.report.source.replace('f+t*f', 'f+f*t')))
  assert.throws(() => theoremProgram(proof.report.source.replace('+p*e-e*p', '+e*p-e*p')))
  assert.throws(() =>
    theoremProgram(proof.report.source.replace('a*c+a*c+a*c+a*c', 'a*c+a*c+a*c+c*a')),
  )
  assert.throws(() =>
    theoremProgram(proof.report.source.replace('u*u-u*x-x*u-u*x+x*x', 'u*u-u*x-x*u+x*x')),
  )
  assert.throws(() => theoremProgram(proof.report.source.replace('m*q+p*n', 'm*q+n*p')))
  assert.throws(() => theoremProgram(proof.report.source.replace('v-a*a*a*v', 'v-a*a*v*a')))
  assert.throws(() =>
    theoremProgram(proof.report.source.replace('b*(t-b)-a*b-b*a', 'b*(t-b)-a*b-a*b')),
  )
  assert.equal(proof.lean, loadProof('lean/Realization.lean'))
  assert.throws(() =>
    theoremProgram(proof.report.source.replace('portB(e:R,o:R) = e-o', 'portB(e:R,o:R) = e+o')),
  )
  assert.throws(() =>
    theoremProgram(proof.report.source.replace('x*x-x*y-y*x+y*y', 'x*x-x*y-x*y+y*y')),
  )
  assert.throws(() => theoremProgram(proof.report.source.replace('a*a*b-b', 'a*a*b+b')))
  assert.throws(() => theoremProgram(proof.report.source.replace('a*u,b*v', 'a*v,b*v')))
  assert.throws(() => theoremProgram(proof.report.source.replace('t)-t*b = a', 't)+t*b = a')))
  assert.throws(() =>
    theoremProgram(proof.report.source.replace('a+three(b)-c-d-doubleAxis(e)', 'a+three(b)-c-d-e')),
  )
  assert.throws(() =>
    theoremProgram(
      proof.report.source.replace('three(a)+b+c+d+doubleAxis(e)', 'three(a)-b+c+d+doubleAxis(e)'),
    ),
  )
  assert.throws(() => theoremProgram(proof.report.source.replace('= a-b-c-d', '= a+b-c-d')))
  assert.throws(() =>
    theoremProgram(proof.report.source.replace('balancedRead(a+t,b+t)', 'balancedRead(a+t,b-t)')),
  )
  assert.throws(() => theoremProgram(proof.report.source.replace('x-y-p-q', 'x-y+p-q')))
  assert.throws(() => theoremProgram(proof.report.source.replace('x+t,y+t', 'x+t,y-t')))
  assert.throws(() => theoremProgram(proof.report.source.replace('x+delta(x,y)', 'y+delta(x,y)')))
  assert.throws(() =>
    theoremProgram(proof.report.source.replace('x-x-(x+a*t+b*s)', 'x-x-(x+t*a+b*s)')),
  )
  assert.throws(() => theoremProgram(proof.report.source.replace('a*(e-h)', 'a*(h-e)')))
  assert.throws(() =>
    theoremProgram(proof.report.source.replace('a*readout(e,h)+b', 'a*readout(h,e)+b')),
  )
  assert.throws(() =>
    theoremProgram(proof.report.source.replace('= readout(e,h)', '= readout(h,e)')),
  )
})
test('Lean checks realization formulas', { skip: !process.env.LEAN_BIN }, () => {
  const r = spawnSync(process.env.LEAN_BIN, ['lean/Realization.lean'], { encoding: 'utf8' })
  assert.equal(r.status, 0, r.stdout + r.stderr)
  assert.doesNotMatch(r.stdout, /sorryAx|native_decide/)
})
