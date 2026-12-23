import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { theoryDependencies, theoryImpact, theoryProgram } from '../src/proofs/theories.ts'
import { theoremProgram } from '../src/proofs/theorems.ts'
const example = readFileSync('examples/metric.theory', 'utf8')
const scalar = [
  'theory Products',
  'object a : R',
  'object b : R',
  'axiom commute() : a*b = b*a',
  'def triple(x:R) = x*a',
  'theorem moved() : triple(a*b) = triple(b*a)',
  'use commute() through triple',
  'sum',
  'end',
].join('\n')
const diamond = [
  'theory Root',
  'object x : R',
  'axiom vanish(i:I) : D(i,x) = 0',
  'end',
  'theory Left extends Root',
  'lemma first(i:I) : D(i,x) = 0',
  'use vanish(i)',
  'sum',
  'end',
  'theory Right',
  'extends Root',
  'lemma second(j:I) : D(j,x) = 0',
  'use vanish(j)',
  'sum',
  'end',
  'theory Join extends Left, Right',
  'theorem together(i:I,j:I) : D(i,x) + D(j,x) = 0',
  'use first(i)',
  'use second(j)',
  'sum',
  'end',
].join('\n')
test('transitive proof slice, unused premise and unconditional calculation', () => {
  const { report, lean } = theoryProgram(example)
  const t = report.theories.at(-1)
  const get = (n) => t.nodes.find((x) => x.name === n)
  const audit = theoryDependencies(example, 'ParallelForm.cyclic')
  assert.deepEqual(
    audit.steps.map((x) => x.id),
    ['SymmetricForm.swap', 'SymmetricForm.antisymmetricPart', 'ParallelForm.cyclic'],
  )
  assert.throws(() => theoryDependencies(example, 'ParallelForm.diagonal'))
  assert.equal(report.selected, 'ParallelForm')
  assert.deepEqual(get('cyclic').required, ['SymmetricForm.swap'])
  assert.deepEqual(get('cyclic').viaLemmas, ['SymmetricForm.swap'])
  assert.deepEqual(get('cyclic').direct, ['SymmetricForm.antisymmetricPart'])
  assert.deepEqual(get('cyclic').unused, ['ParallelForm.constant', 'ParallelForm.diagonal'])
  assert.deepEqual(get('transported').directAxioms, ['ParallelForm.constant'])
  assert.deepEqual(get('telescope').required, [])
  assert.deepEqual(theoryImpact(example, 'SymmetricForm.swap').affected, [
    'SymmetricForm.antisymmetricPart',
    'ParallelForm.cyclic',
  ])
  assert.deepEqual(theoryImpact(example, 'ParallelForm.diagonal').affected, [])
  assert.throws(() => theoryImpact(example, 'swap'))
  assert.match(lean, /theorem ts_cyclic .*h_swap/)
  assert.doesNotMatch(lean, /h_diagonal|^axiom |sorry/m)
  assert.doesNotMatch(theoryProgram(example, 'SymmetricForm').lean, /ts_cyclic/)
  assert.throws(() => theoryProgram(example.replace(/  axiom swap.*\n/, '')))
  assert.doesNotThrow(() => theoryProgram(example.replace(/  axiom diagonal.*\n/, '')))
})
test('diamond inheritance shares one declared premise, independent names cannot collide', () => {
  const t = theoryProgram(diamond).report.theories.at(-1)
  assert.deepEqual(t.premises, ['Root.vanish'])
  assert.deepEqual(t.nodes.at(-1).required, ['Root.vanish'])
  assert.throws(() => theoryProgram(diamond.replace('lemma second', 'lemma first')))
  assert.throws(() => theoryProgram(diamond.replace('Left, Right', 'Left, Left')))
  assert.throws(() => theoryProgram(diamond.replace('theory Root', 'theory Root extends Join')))
  assert.throws(() =>
    theoryProgram(diamond.replace('extends Root\nlemma second', '\nlemma second')),
  )
})
test('reject broken scope, invalid instantiation, unproved claims and leaking hypotheses', () => {
  for (const bad of [
    example.replace('swap(i,j)', 'swap(0,j)'),
    example.replace('extends SymmetricForm', ''),
    example.replace('object g : [I I]', 'object g : I'),
    example.replace('use swap(i,j)', 'use antisymmetricPart(i,j)'),
    example.replace('use swap(i,j)\n    sum', 'normalize'),
    example.trim().slice(0, -3),
    scalar.replace('use commute() through triple', 'use commute()'),
    scalar.replace('commute() :', 'commute() : missing ='),
  ])
    assert.throws(() => theoryProgram(bad))
  assert.throws(() =>
    theoremProgram('axiom all(x:R) : x = 0\ntheorem falsehood(x:R) : x = 0\nuse all(x)\nsum'),
  )
  assert.throws(() => theoryProgram(example, 'Ghost'))
})
test('built-in assumptions remain distinct from user axioms', () => {
  const src =
    'theory Derivatives\ntheorem mixed(i:I,j:I,x:R) : D(i,D(j,x)) = D(j,D(i,x))\nassume commuting\nnormalize\nend'
  const node = theoryProgram(src).report.theories[0].nodes[0]
  assert.deepEqual(node.assumptions, ['Ring', 'Calculus', 'Commutes'])
  assert.deepEqual(node.required, [])
  assert.throws(() => theoryProgram(src.replace('assume commuting\n', '')))
})
test(
  'Lean validates conditional exports and rejects deleting a necessary hypothesis',
  { skip: !process.env.LEAN_BIN },
  () => {
    const run = (input) =>
      spawnSync(process.env.LEAN_BIN, ['--stdin'], {
        input,
        encoding: 'utf8',
        windowsHide: true,
        timeout: 120000,
      })
    for (const src of [example, diamond, scalar]) {
      const out = run(theoryProgram(src).lean)
      assert.equal(out.status, 0, String(out.error || out.stdout + out.stderr))
      assert.doesNotMatch(out.stdout, /sorryAx/)
    }
    const changed = theoryProgram(scalar).lean.replace(
      ' (h_commute : (v_a * v_b) = (v_b * v_a))',
      '',
    )
    assert.notEqual(changed, theoryProgram(scalar).lean)
    assert.equal(run(changed).status, 1)
  },
)

test('audit distinguishes an echoed postulate, dispensable citations and elementary identities', () => {
  const src = readFileSync('examples/audit.theory', 'utf8')
  const read = (name) => theoryDependencies(src, 'Audit.' + name)
  assert.deepEqual(read('echo').audit, { restates: ['Audit.swap'], withoutCitations: 'unresolved' })
  assert.deepEqual(read('cancel').required, ['Audit.swap'])
  assert.deepEqual(read('cancel').audit, { restates: [], withoutCitations: 'normalize' })
  assert.equal(read('expanded').audit.withoutCitations, 'unfold')
  assert.equal(read('identical').audit.withoutCitations, 'reflexive')
  assert.throws(() => theoryProgram(src.replace('use -bridge(p,q)', 'use -echo(p,q)')))
  assert.throws(() => theoryProgram(src.replace('use -bridge(p,q)', 'normalize')))
})
