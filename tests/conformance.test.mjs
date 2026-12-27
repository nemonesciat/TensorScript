import { sections } from '../src/sections.ts'
import { moduleLean } from '../src/arithmetic-lean.ts'
import { cohomologyLean } from '../src/cohomology-lean.ts'
import { cohomologyExamples } from '../src/cohomology-examples.ts'
import { mapLaw, mapLawLean, replayMapLaw, specializeLaw } from '../src/proofs/map-laws.ts'
import {
  rankLeanInstance,
  linearCertificate,
  replayLinear,
  linearLean,
} from '../src/proofs/linear-certificate.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { compile, evaluate } from '../src/core.ts'
import { conform } from '../src/proofs/conformance.ts'
import { polynomialLean } from '../src/proofs/polynomial-lean.ts'
import { emitLean } from '../src/lean.ts'
const file = (name) => readFileSync('examples/' + name + '.tsr', 'utf8')
const pairs = [
  'duality',
  'jacobi',
  'swap',
  'ricci',
  'rational',
  'inverse',
  'metric-dual',
  'basis',
  'cofactors',
  'linear',
  'kernel',
  'cohomology',
  'intersection',
  'sections',
].map((name) => ({
  name,
  source: file(name === 'swap' ? 'algebra-1' : 'conformance/' + name),
  sample: file('conformance/' + name + '-input'),
}))
const commute =
  'space V = 2\nsymbol A,B : End(V)\nAB = compose(A,B)\nBA = compose(B,A)\nprove AB = BA'
const maps = 'space V = 2\nA : V -> V = matrix(1,2,0,1)\nB : V -> V = matrix(1,0,3,1)'
for (const { name, source, sample } of pairs) {
  test(name + ' compares every intermediate and emits a general typed obligation', () => {
    const r = conform(source, sample)
    assert.ok(r.exact.passed)
    assert.equal(
      r.components,
      {
        duality: 42,
        jacobi: 92,
        swap: 19,
        ricci: 279,
        rational: 27,
        inverse: 40,
        'metric-dual': 27,
        basis: 49,
        cofactors: 48,
        linear: 67,
        kernel: 35,
        cohomology: 27,
        intersection: 32,
        sections: 18,
      }[name],
    )
    assert.ok(r.claims.every((c) => c.closed && c.holds))
    const lean = polynomialLean(source)
    if (name === 'inverse' || name === 'metric-dual') {
      const values = evaluate(compile(r.exact.source)).values
      assert.match(lean, /\(_x0 : Int\)/)
      assert.match(lean, / ≠ 0/)
      assert.equal(r.extensions[0].from, 'Int')
      assert.equal(r.exact.assumptions[0].name, 'det')
      if (name === 'inverse') {
        assert.deepEqual(values.det, ['2'])
        assert.deepEqual(values.inverse, ['1/2', '-1/2', '-1/2', '3/2'])
      } else {
        assert.deepEqual(values.det, ['-3'])
        assert.deepEqual(values.flat, ['5/3', '-1/6'])
        assert.deepEqual(values.sharp, ['1/2', '2/3'])
      }
    }
    if (name === 'kernel') {
      const v = evaluate(compile(r.exact.source)).values
      assert.deepEqual(v.k, ['6', '4', '-2'])
      assert.deepEqual(v.z, ['0', '0'])
    }
    if (name === 'rational') {
      const values = evaluate(compile(r.exact.source)).values
      assert.deepEqual(values.left, ['17/42', '-1/21'])
      assert.deepEqual(values.average, ['2/3'])
      assert.equal(r.exact.domain, 'rational')
      assert.match(lean, /: Rat/)
    }
    if (name === 'ricci') {
      assert.match(lean, /-- _x5 = g\[2,3\]/)
      assert.deepEqual(evaluate(compile(r.exact.source)).values.Ric, [
        '4',
        '-2',
        '6',
        '8',
        '2',
        '0',
        '-4',
        '14',
        '10',
      ])
    }
    assert.doesNotMatch(lean, /\b(sorry|axiom|native_decide)\b/)
    assert.equal(
      lean.match(/theorem claim/g).length,
      r.exact.assertions.reduce((n, a) => n + a.components, 0),
    )
    if (name === 'duality') {
      const values = evaluate(compile(r.exact.source)).values
      assert.deepEqual(values.y, ['8', '-6', '-15'])
      assert.deepEqual(values.lhs, ['-65'])
      assert.deepEqual(values.u, ['12'])
    }
  })
}
test('agreement at one sample cannot close a false polynomial', () => {
  for (const [sample, holds] of [
    [maps, false],
    [maps.replace('1,0,3,1', '1,0,0,1'), true],
  ]) {
    const [c] = conform(commute, sample).claims
    assert.equal(c.holds, holds)
    assert.equal(c.closed, false)
  }
})
test('check spaces, dimensions, variance and all swap assumptions before specialization', () => {
  const [{ source, sample }, , swap] = pairs
  assert.throws(
    () =>
      conform(source, sample.replace('x : V', 'x : U').replace('space W', 'space U = 2\nspace W')),
    /matching types/,
  )
  assert.throws(
    () => conform(source, sample.replace('f : W* = covector', 'f : W = vector')),
    /matching types/,
  )
  assert.throws(
    () => conform(commute, 'space V = 1\nA : V -> V = matrix(1)\nB : V -> V = matrix(1)'),
    /Dimension mismatch/,
  )
  assert.throws(() => conform(swap.source, swap.sample.replace('0,2,-3', '1,2,-3')), /violates/)
  assert.throws(() => conform(swap.source, swap.sample.replace('1,2,3', '1,1,3')), /violates/)
})
test('distinct typed zeros and exact products beyond safe machine integers', () => {
  const law =
    'space V = 1\nsymbol a : Int\nsymbol x : V\ns = mul(a,a)\nz = sub(s,s)\nw = sub(x,x)\nprove z = zero\nprove w = zero'
  const r = conform(law, 'space V = 1\na : Int = scalar(999999999999)\nx : V = vector(1)')
  assert.deepEqual(evaluate(compile(r.exact.source)).values.s, ['999999999998000000000001'])
  assert.equal(r.exact.passed, true)
})
function lean(input, valid) {
  const result = spawnSync(process.env.LEAN_BIN, ['--stdin'], {
    input,
    encoding: 'utf8',
    timeout: 60000,
    windowsHide: true,
  })
  if (result.error) throw result.error
  const output = result.stdout + result.stderr
  assert.equal(result.status, valid ? 0 : 1, output.slice(0, 1500))
  if (!valid) assert.match(output, /grind.*failed|unsolved goals|decide.*is false/is)
}
test(
  'Lean checks both exports and rejects false laws and false instances',
  { skip: !process.env.LEAN_BIN },
  () => {
    for (const { source, sample } of pairs) {
      lean(polynomialLean(source), true)
      lean(emitLean(compile(conform(source, sample).exact.source)), true)
    }
    // Strip only the hypothesis in a one-component export. The kernel must not accept cancellation at zero.
    const cancellation = polynomialLean(
      'domain Rat\nsymbol x : Rat from Int\nassume nonzero(x)\none = scalar(1)\nr = div(x,x)\nprove r = one',
    )
    lean(cancellation, true)
    const withoutPremise = cancellation.replace('(h0 : (_x0 : Rat) ≠ 0)', '')
    assert.notEqual(cancellation, withoutPremise)
    lean(withoutPremise, false)
    const wrong = pairs[4].source.replace('5/6', '4/6')
    const mismatch = conform(wrong, pairs[4].sample)
    assert.equal(mismatch.claims[0].holds, false)
    assert.equal(mismatch.claims[0].closed, false)
    lean(polynomialLean(wrong), false)
    // Check actual inequalities. A tactic timeout on a false equality is inconclusive.
    const counterexample = emitLean(compile(mismatch.exact.source)).replace(
      /(theorem claim1_\d+ : \w+) = /g,
      '$1 ≠ ',
    )
    assert.equal(counterexample.match(/claim1_\d+ : \w+ ≠/g)?.length, 2)
    lean(counterexample, true)
    lean(polynomialLean(commute), false)
    lean(emitLean(compile(conform(commute, maps).exact.source)), false)
    lean(polynomialLean(pairs[2].source.replace('assume symmetric(S,1,2)', '')), false)
  },
)

const lawFile = (name) => readFileSync('examples/conformance/' + name + '.law', 'utf8')
const system = (entries = '0,2,4,1,0,3') =>
  'domain Rat\nspace V = 3\nspace W = 2\nA : V -> W = matrix(' + entries + ')\nb : W = vector(1,2)'
const systems = [
  system(),
  system('0,2,4,0,2,4'),
  system('0,0,0,0,0,0'),
  system('1/3,2/5,-1,0,3/7,2'),
  system().replace('V = 3', 'V = 2').replace('0,2,4,1,0,3', '0,2,1,0'),
]
for (const name of ['frames', 'split']) {
  test(
    name + ' replays dimension-free cancellations and checks a rectangular specialization',
    () => {
      const law = lawFile(name),
        sample = file('conformance/' + name + '-input')
      const { symbolic, exact } = specializeLaw(law, sample)
      assert.ok(exact.passed && symbolic.closed)
      assert.deepEqual(replayMapLaw(law, JSON.parse(JSON.stringify(symbolic))), symbolic)
      symbolic.claims[0].left.word.push('invented')
      assert.throws(() => replayMapLaw(law, symbolic), /trace/)
      assert.throws(() => specializeLaw(law, sample.replace('1/2', '1/3')), /premise/)
    },
  )
}
test('law replay accepts a different valid cancellation order and rejects a wrong premise', () => {
  const source = lawFile('frames')
  const cert = mapLaw(source)
  const side = cert.claims[1].left
  assert.deepEqual(side.word, ['Q', 'R', 'A', 'P', 'L'])
  side.steps = [
    { position: 4, premise: 1 },
    { position: 1, premise: 3 },
  ]
  assert.ok(replayMapLaw(source, cert).closed)
  assert.match(mapLawLean(source, cert), /have e0 := h0 z/)
  side.steps[0].premise = 2
  assert.throws(() => replayMapLaw(source, cert), /trace/)
})
test('a retraction does not supply its converse, even if a square sample suggests it', () => {
  const law =
    'domain Rat\nspace U\nspace V\nsymbol P : U -> V\nsymbol L : V -> U\nassume leftInverse(L,P)\nQ = compose(P,L)\nI = identity(V)\nprove Q = I'
  const sample =
    'domain Rat\nspace U = 1\nspace V = 2\nP : U -> V = matrix(1,0)\nL : V -> U = matrix(1,0)'
  const result = specializeLaw(law, sample)
  assert.equal(result.symbolic.closed, false)
  assert.equal(result.exact.passed, false)
  assert.throws(() => mapLawLean(law), /open/)
  assert.throws(() => mapLaw(law.replace('L,P', 'P,P')), /oppositely/)
  assert.throws(() => mapLaw(law.replace('identity(V)', 'identity(U)')), /matching types/)
  assert.throws(() => mapLaw(law.replace('identity(V)', 'matrix(1)')))
  assert.equal(
    specializeLaw(law, sample.replace('V = 2', 'V = 1').replaceAll('1,0', '1')).exact.passed,
    true,
  )
})
test('replay checks witnesses without choosing a particular elimination sequence', () => {
  const source = system(),
    cert = linearCertificate(source, 'A', 'b')
  assert.ok(replayLinear(source, JSON.parse(JSON.stringify(cert))).equations > 20)
  assert.throws(() => replayLinear(source + '\n', cert), /source/)
  for (const key of ['kernel', 'image', 'rref', 'transform', 'inverseTransform']) {
    const altered = structuredClone(cert)
    altered.report[key][0][0] = '99'
    assert.throws(() => replayLinear(source, altered), /certificate/)
  }
  for (const patch of [
    { rank: 1 },
    { nullity: 0 },
    { pivots: [2, 1] },
    { targetSpace: 'V' },
    { solution: { status: 'unique', particular: ['2', '1/2', '0'] } },
  ]) {
    assert.throws(
      () => replayLinear(source, { ...cert, report: { ...cert.report, ...patch } }),
      /certificate/,
    )
  }
  // A different particular solution in the same fiber is valid.
  cert.report.solution.particular = ['-1', '-3/2', '1']
  assert.ok(replayLinear(source, cert).equations)
  const other = linearCertificate(systems[1], 'A', 'b')
  other.report.solution.pairing = '0'
  assert.throws(() => linearLean(systems[1], other), /pairing/)
})
test('rank witnesses specialize the abstract splitting law', () => {
  for (const source of systems) {
    const { report: r } = linearCertificate(source, 'A', 'b')
    if (!r.rank) continue
    const m = r.rref.length,
      n = r.rref[0].length,
      k = r.rank
    const matrix = (label, rows) => label + ' = matrix(' + rows.flat().join(',') + ')'
    const sample = [
      'domain Rat',
      'space V = ' + n,
      'space W = ' + m,
      'space U = ' + k,
      matrix('R : V -> U', r.rref.slice(0, k)),
      matrix(
        'J : U -> V',
        r.rref[0].map((_, i) => r.pivots.map((j) => Number(i + 1 === j))),
      ),
      matrix(
        'Y : U -> W',
        r.rref.map((_, i) => r.image.map((col) => col[i])),
      ),
      matrix('L : W -> U', r.transform.slice(0, k)),
    ].join('\n')
    const { exact, symbolic } = specializeLaw(lawFile('split'), sample)
    assert.ok(exact.passed && symbolic.closed)
    assert.deepEqual(evaluate(compile(exact.source)).values.A, evaluate(compile(source)).values.A)
  }
})
test(
  'Lean checks dimension-free laws, concrete fibers and rejected proof edits',
  { skip: !process.env.LEAN_BIN },
  () => {
    lean(readFileSync('lean/SplitLinear.lean', 'utf8'), true)
    for (const name of ['additive', 'complement']) {
      const { exact } = specializeLaw(lawFile(name), file('conformance/' + name + '-input'))
      lean(emitLean(compile(exact.source)), true)
    }
    for (const name of ['frames', 'split']) {
      const law = lawFile(name)
      lean(mapLawLean(law), true)
      lean(
        emitLean(compile(specializeLaw(law, file('conformance/' + name + '-input')).exact.source)),
        true,
      )
    }
    for (const s of systems) {
      const text = linearLean(s, linearCertificate(s, 'A', 'b'))
      assert.doesNotMatch(text, /\b(sorry|axiom|native_decide)\b/)
      assert.match(text, /solutionDescription/)
      lean(text, true)
    }
    const s = system()
    const text = linearLean(s, linearCertificate(s, 'A', 'b'))
    const bad = text.replace(/(theorem reduceRows_0 .* = )\([^\n]+? : Rat\)/, '$1(99 : Rat)')
    assert.notEqual(text, bad)
    lean(bad.replace(' = (99 : Rat)', ' ≠ (99 : Rat)'), true)
    lean(bad.replace('by decide +kernel', 'by grind'), false)
  },
)

const dimensionLaw =
  'domain Rat\nspace V\nspace W\nsymbol A : V -> W\nprove rank(A) + nullity(A) = dim(V)'
const dimensionSamples = [
  'domain Rat\nspace V = 2\nspace W = 3\nA : V -> W = matrix(1,0,0,1,2,3)',
  'domain Rat\nspace V = 2\nspace W = 3\nA : V -> W = matrix(0,0,0,0,0,0)',
  'domain Rat\nspace V = 3\nspace W = 2\nA : V -> W = matrix(1/2,1,3,1,2,6)',
]
for (const name of ['additive', 'complement']) {
  test(name + ' agrees on signed paths, exact assertions and replayed dimensions', () => {
    const source = lawFile(name),
      sample = file('conformance/' + name + '-input')
    const { symbolic, exact } = specializeLaw(source, sample)
    assert.ok(exact.passed && symbolic.closed)
    assert.deepEqual(replayMapLaw(source, JSON.parse(JSON.stringify(symbolic))), symbolic)
    assert.ok(symbolic.claims.every((c) => c.residual.length === 0))
    const [r] = exact.ranks
    assert.deepEqual([r.rank, r.nullity, r.dimension], [2, 1, 3])
    assert.equal(replayLinear(exact.source, r.certificate).report.rank, 2)
    if (name === 'additive') {
      assert.deepEqual(evaluate(compile(exact.source)).values.left, ['37'])
      assert.equal(symbolic.claims[0].terms.length, 8)
    } else assert.ok(symbolic.claims[0].terms.some((t) => t.steps.length))
    symbolic.claims[0].terms[0].sign *= -1
    assert.throws(() => replayMapLaw(source, symbolic), /trace/)
  })
}
test('rank-nullity uses the source and handles injective, zero and deficient maps', () => {
  for (const [i, sample] of dimensionSamples.entries()) {
    const { symbolic, exact } = specializeLaw(dimensionLaw, sample)
    const r = exact.ranks[0]
    assert.deepEqual(
      [r.rank, r.nullity],
      [
        [2, 0],
        [0, 2],
        [1, 2],
      ][i],
    )
    assert.ok(r.passed)
    assert.match(rankLeanInstance(exact.source, r.certificate), /TensorScript.matrixDimensions/)
    symbolic.ranks[0].steps.pop()
    assert.throws(() => replayMapLaw(dimensionLaw, symbolic), /trace/)
  }
  assert.throws(() => mapLaw(dimensionLaw.replace('dim(V)', 'dim(W)')), /source space/)
  assert.throws(() => mapLaw(dimensionLaw.replace('nullity(A)', 'nullity(B)')), /same map/)
  assert.throws(() => mapLaw(dimensionLaw.replace('V -> W', 'V')), /earlier map/)
})
test('noncommuting words survive distribution and a false sign fails the sample', () => {
  const commute =
    'domain Rat\nspace V\nsymbol A,B : End(V)\nC = sub(compose(A,B),compose(B,A))\nprove C = zero'
  assert.equal(mapLaw(commute).claims[0].residual.length, 2)
  const wrong = lawFile('additive').replace('sub(A,B)', 'add(A,B)')
  const result = specializeLaw(wrong, file('conformance/additive-input'))
  assert.equal(result.symbolic.closed, false)
  assert.equal(result.exact.passed, false)
  assert.throws(() => mapLawLean(wrong), /open/)
  assert.throws(
    () =>
      mapLaw(
        commute
          .replace(
            'prove C = zero',
            Array.from(
              { length: 10 },
              (_, i) => 'T' + (i + 1) + ' = add(T' + i + ',T' + i + ')',
            ).join('\n') + '\nprove T10 = zero',
          )
          .replaceAll('T0', 'C'),
      ),
    /expansion limit/,
  )
})

test(
  'Mathlib checks original additive identities, rank-nullity and instantiated rank certificates',
  { skip: !process.env.TENSORSCRIPT_MATHLIB },
  () => {
    // Batch imports so the dependency graph loads once per run.
    const units = [readFileSync('lean/mathlib/RankNullity.lean', 'utf8')]
    for (const name of ['additive', 'complement']) {
      const source = lawFile(name),
        { symbolic, exact } = specializeLaw(source, file('conformance/' + name + '-input'))
      units.push(
        mapLawLean(source, symbolic),
        rankLeanInstance(exact.source, exact.ranks[0].certificate),
      )
    }
    units.push(mapLawLean(dimensionLaw))
    for (const sample of dimensionSamples) {
      const { exact } = specializeLaw(dimensionLaw, sample)
      units.push(rankLeanInstance(exact.source, exact.ranks[0].certificate))
    }
    const imports = new Set(),
      bodies = units.map((s, i) => {
        const body = s.replace(/^import .+$/gm, (line) => {
          imports.add(line)
          return ''
        })
        return i ? 'namespace Check' + i + '\n' + body + '\nend Check' + i : body
      })
    const input = [...imports, ...bodies].join('\n')
    assert.doesNotMatch(input, /\b(sorry|axiom|native_decide)\b/)
    const lake = process.env.TENSORSCRIPT_MATHLIB === 'lake'
    const result = spawnSync(
      lake ? 'lake' : process.env.LEAN_BIN,
      lake ? ['env', 'lean', '--stdin'] : ['--stdin'],
      {
        input,
        encoding: 'utf8',
        timeout: 240000,
        cwd: 'lean/mathlib',
        windowsHide: true,
      },
    )
    if (result.error) throw result.error
    const log = result.stdout + result.stderr
    assert.equal(
      result.status,
      0,
      log.slice(Math.max(0, log.indexOf('error') - 100), Math.max(0, log.indexOf('error')) + 2000),
    )
  },
)

test(
  'Lean checks exact frame entries and rejects a changed target',
  { skip: !process.env.LEAN_BIN },
  () => {
    const [triangle, , , , joint] = cohomologyExamples.map((e) => e.source)
    const proof = cohomologyLean(triangle + '\n' + joint.split('\n').slice(1).join('\n'))
    const run = (code) =>
      spawnSync(process.env.LEAN_BIN, ['--stdin'], {
        input: code,
        encoding: 'utf8',
        windowsHide: true,
        timeout: 60000,
      })
    const r = run(proof)
    assert.equal(r.status, 0, r.stdout + r.stderr)
    assert.equal(run(proof.replace('= (1) := by decide', '= (2) := by decide')).status, 1)
  },
)

test(
  'Lean checks both normal form witnesses and rejects a false diagonal',
  { skip: !process.env.LEAN_BIN },
  () => {
    const proof = moduleLean([
      ['1', '2'],
      ['1', '14'],
    ])
    lean(proof, true)
    const wrong = proof.replace(/(theorem smith_1_1 .* = )\(12\)/, '$1(13)')
    assert.notEqual(proof, wrong)
    lean(wrong, false)
  },
)

test(
  'Lean checks the section frame and rejects a changed kernel entry',
  { skip: !process.env.LEAN_BIN },
  () => {
    const source = readFileSync('examples/triangle.sections', 'utf8')
    const proof = cohomologyLean(sections(source).complexSource)
    lean(proof, true)
    const wrong = proof.replace(/(theorem C0_degree0_normal_0_0 .* = )\(0\)/, '$1(1)')
    assert.notEqual(proof, wrong)
    lean(wrong, false)
  },
)

test(
  'Lean accepts the overlap witness and rejects a false pairing',
  { skip: !process.env.LEAN_BIN },
  async () => {
    const { coversLean } = await import('../src/covers.ts')
    const proof = coversLean(readFileSync('examples/loop.cover', 'utf8'))
    lean(proof, true)
    const wrong = proof.replace(/(theorem obstruction .* = )\(1\)/, '$1(0)')
    assert.notEqual(proof, wrong)
    lean(wrong, false)
  },
)

test(
  'Lean verifies nonconstant sheaf frames and rejects a changed square',
  { skip: !process.env.LEAN_BIN },
  async () => {
    const { descent } = await import('../src/descent.ts')
    const proof = cohomologyLean(
      descent(readFileSync('examples/frames.sheaf', 'utf8')).complexSource,
    )
    lean(proof, true)
    const wrong = proof.replace(/(theorem C0_degree0_square_0_0 .* = )\(0\)/, '$1(1)')
    assert.notEqual(proof, wrong)
    lean(wrong, false)
  },
)

test(
  'Lean checks both routes to the sample area and rejects a changed numerator',
  { skip: !process.env.LEAN_BIN },
  async () => {
    const { observationLean } = await import('../src/observation.ts')
    const proof = observationLean(JSON.parse(readFileSync('examples/area.observation.json')))
    lean(proof, true)
    const wrong = proof.replace(' = 16 :=', ' = 15 :=')
    assert.notEqual(proof, wrong)
    lean(wrong, false)
  },
)
