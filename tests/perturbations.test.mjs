import test from 'node:test'
import assert from 'node:assert/strict'
import { perturbations, design } from '../src/proofs/perturbations.ts'
import { theoremProgram } from '../src/proofs/theorems.ts'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
const program = readFileSync('examples/reconstruction.thm', 'utf8').replaceAll('\r\n', '\n')
const { designs, witnesses } = perturbations()
const dot = (a, b) => Array.from(a).reduce((n, t, i) => n + Number(t) * Number(b[i]), 0)
test('check integer decoders, all hidden responses and all 128 sets of masks', () => {
  assert.equal(designs.length, 35)
  assert.deepEqual(
    [0, 1, 2].map((n) => designs.filter((d) => Math.abs(d.determinant) === n).length),
    [6, 28, 1],
  )
  assert.equal(new Set(witnesses.map((w) => w.response)).size, 8)
  for (const d of designs) {
    if (d.decoder) {
      for (let j = 0; j < 3; j++)
        assert.deepEqual(
          d.decoder.map((row) =>
            dot(
              row,
              d.masks.map((m) => m[j]),
            ),
          ),
          [0, 1, 2].map((i) => Number(i === j)),
        )
    } else assert.ok(d.hidden && d.masks.every((m) => dot(m, d.hidden) % 2 === 0))
  }
  for (let subset = 0; subset < 128; subset++) {
    const masks = Array.from({ length: 7 }, (_, i) => (i + 1).toString(2).padStart(3, '0')).filter(
      (_, i) => subset & (1 << i),
    )
    const transcripts = witnesses.map((w) => masks.map((m) => dot(m, w.response) % 2).join(''))
    assert.equal(
      new Set(transcripts).size === 8,
      designs.some((d) => d.decoder && d.masks.every((m) => masks.includes(m))),
    )
  }
  assert.throws(() => design(['100', '100', '000']))
})
test('index substitution, field arity, forward transport and one-step unfolding', () => {
  const r = theoremProgram(program)
  assert.equal(r.lean, readFileSync('lean/Reconstruction.lean', 'utf8').replaceAll('\r\n', '\n'))
  const cost = (s) => theoremProgram(s).report.targets.find((t) => t.name === 'perturb')
  assert.deepEqual(
    [cost(program).peakTerms, cost(program.replace('  unfold', '  normalize')).peakTerms],
    [48, 492],
  )
  for (const bad of [
    program.replace('A[i]', 'A[x]'),
    program.replace('G[i,j]', 'G[i]'),
    program.replace('A[i]', 'A[u]'),
    program.replace('through square', 'through K'),
    program.replace('through square', ''),
    program.replace('A[i]+u', 'A[i]-u'),
  ])
    assert.throws(() => theoremProgram(bad))
  const renamed =
    'lemma eq(A:[I],i:I) : A[i] = A[i]\n normalize\ntheorem test(B:[I],j:I) : B[j] = B[j]\n use eq(B,j)\n sum'
  assert.match(theoremProgram(renamed).lean, /ts_eq v_B v_j/)
})
test('mask interface decodes readings in selected order and reports repeated masks', () => {
  const selects = ['110', '101', '011'].map((value) => ({
    value,
    addEventListener(k, fn) {
      this.update = fn
    },
  }))
  const button = {
      addEventListener(k, fn) {
        this.click = fn
      },
    },
    output = {}
  const box = {
    querySelector: (s) =>
      s === 'script' ? { textContent: JSON.stringify(designs) } : s === 'button' ? button : output,
    querySelectorAll: () => selects,
  }
  runInNewContext(readFileSync('tools/pages/perturbations.js', 'utf8'), {
    document: { getElementById: () => box },
  })
  assert.match(output.textContent, /111 and 000/)
  button.click()
  assert.match(output.textContent, /X = a \+ b − c/)
  selects[0].value = '101'
  selects[0].update()
  assert.match(output.textContent, /repeated/)
})

test('the indexed language tutorial runs', () => {
  const tutorial = readFileSync('tools/wiki/Theorem-Language.md', 'utf8')
    .split('\x60\x60\x60')
    .find((s) => s.startsWith('\ndef square('))
  assert.equal(theoremProgram(tutorial).report.targets[0].name, 'transported')
})
