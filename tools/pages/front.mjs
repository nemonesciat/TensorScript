import { perturbations } from '../../src/proofs/perturbations.ts'
import { theoremProgram } from '../../src/proofs/theorems.ts'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { searchPath } from '../../src/proofs/path-search.ts'
import { replayPath } from '../../src/proofs/path-replay.ts'
import { esc, space, research } from './library.mjs'
const read = (f) => readFileSync(f, 'utf8').trim()
const problem = JSON.parse(read('examples/commuting.json'))
const proof = replayPath(JSON.parse(read('examples/commuting-witness.json')), problem)
const walk = proof.steps.map((s) => s.word)
const words = Array.from({ length: 64 }, (_, i) =>
  i.toString(2).padStart(6, '0').replaceAll('0', 'A').replaceAll('1', 'B'),
).filter((w) => w.split('A').length === 4)
const layers = Array.from({ length: 10 }, () => [])
for (const w of words) {
  const inv = [...w].reduce(
    (sum, c, i) => sum + (c === 'B' ? w.slice(i).split('A').length - 1 : 0),
    0,
  )
  layers[inv].push(w)
}
const points = layers.flatMap((group, i) =>
  group.map((w, j) => ({
    w,
    x: 40 + i * 79,
    y: 114 + 76 * (j - (group.length - 1) / 2),
    threshold: replayPath(searchPath({ ...problem, target: w }), { ...problem, target: w }).height,
  })),
)
const counts = [0, 1, 2].map((b) => points.filter((p) => p.threshold <= b).length)
if (counts.join() !== '2,6,20' || proof.area !== 7 || proof.height !== 2)
  throw Error('Proof path fixture changed')
const edges = points
  .flatMap((a) =>
    points
      .filter(
        (b) =>
          b.x > a.x &&
          [...a.w].some(
            (c, i) =>
              c === 'A' && a.w[i + 1] === 'B' && b.w === a.w.slice(0, i) + 'BA' + a.w.slice(i + 2),
          ),
      )
      .map(
        (b) =>
          `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" class="${walk.includes(a.w) && walk.indexOf(b.w) === walk.indexOf(a.w) + 1 ? 'route' : 'edge'}"/>`,
      ),
  )
  .join('')
const nodes = points
  .map(
    (p) =>
      `<g data-min="${p.threshold}" transform="translate(${p.x} ${p.y})"><circle r="8"/><text y="28">${p.w}</text>${[problem.start, problem.target].includes(p.w) ? '<text y="-18">' + (p.w === problem.start ? 'START' : 'GOAL') + '</text>' : ''}</g>`,
  )
  .join('')
const code = read('examples/algebra-1.tsr')
const run = JSON.parse(
  execFileSync(process.execPath, ['src/cli.mjs', 'algebra', 'examples/algebra-1.tsr'], {
    encoding: 'utf8',
  }),
)
if (!run.checks[0].closed || run.checks[0].residual[0].text !== '0')
  throw Error('Homepage identity failed')
const listing = esc(code).replace(/^(symbol|space|assume|prove)/gm, '<em>$1</em>')
const steps = proof.steps
  .map((s) => `<li><code>${s.word}</code><small>cost ${s.collisions.length}</small></li>`)
  .join('')
const study = theoremProgram(read('examples/second-bianchi.thm')).report
const direct = theoremProgram(read('examples/second-bianchi-direct.thm')).report
const target = (report, name) => report.targets.find((t) => t.name === name)
const readings = [
  [study, 'secondBianchi', 'Modular proof'],
  [direct, 'secondBianchi', 'Direct proof'],
  [study, 'defect', 'Drop commutation'],
  [study, 'probe', 'Isolate one direction'],
]
const tours = readings
  .map(([report, key, label], i) => {
    const t = target(report, key)
    const steps = report.proof.filter((node) => t.dependencies.includes(node.name))
    const premise = steps.some((p) => p.assumptions.includes('Commutes'))
    return (
      '<details class="tour" ' +
      (i === 0 ? 'open' : '') +
      '><summary>' +
      label +
      ' · peak ' +
      t.peakTerms +
      ' · total ' +
      t.totalTerms +
      '</summary><p>' +
      (premise ? 'Assumes commuting derivatives.' : 'No commutation assumption.') +
      ' ' +
      t.applications +
      ' lemma applications.</p>' +
      steps
        .map(
          (p) =>
            '<div class="meter"><code>' +
            esc(p.name) +
            '</code><meter value="' +
            p.terms +
            '" min="0" max="42"></meter><b>' +
            p.terms +
            '</b><small>' +
            esc(p.uses.map((u) => u.name).join(' + ') || 'normalize') +
            '</small></div>',
        )
        .join('') +
      '</details>'
    )
  })
  .join('')
const maskStudy = perturbations().designs
const masks = ['100', '010', '001', '110', '101', '011', '111']
const labels = ['X', 'Y', 'Z', 'X + Y', 'X + Z', 'Y + Z', 'X + Y + Z']
const choices = ['110', '101', '011']
  .map(
    (v, i) =>
      '<label>Reading ' +
      'abc'[i] +
      ' <select>' +
      masks
        .map(
          (m, j) =>
            '<option value="' +
            m +
            '"' +
            (v === m ? ' selected' : '') +
            '>' +
            m +
            ' · ' +
            labels[j] +
            '</option>',
        )
        .join('') +
      '</select></label>',
  )
  .join('')
export const front = `<div class="hero opening">
<div><div class="eyebrow">A language for tensor mathematics</div><h1>TensorScript</h1>
<p class="lead">Write tensor contractions in index notation, check symbolic identities and export selected claims to Lean 4.</p>
<div class="links"><a class="cta" href="examples/distribute.tsr/">Try your first example →</a><a href="#catalogue">Search the docs</a></div>
<p class="install">Open source · Node.js 24 · <a href="reference/wiki/commands/">Command line</a></p></div>
<div class="sample"><div class="caption"><a href="examples/algebra-1.tsr/">algebra-1.tsr</a><span>Integer components</span></div><pre><code>${listing}</code></pre>
<div class="outcome">✓ &nbsp; Symbolic residual &nbsp; 0</div></div></div>
<div class="explanation"><h2>Why does the contraction vanish?</h2><p>Swapping the two indices leaves <i>S</i> unchanged and reverses the sign of <i>F</i>. Each off-diagonal product cancels its partner. On the diagonal, antisymmetry forces <i>F</i> to vanish over the integers. This program checks the identity in dimension three.</p></div>
<section class="study"><div class="eyebrow">Interactive proof · Two commuting maps</div>
<h2>Same result. How expensive is the proof?</h2>
<p>Start with the identity matrix. <strong>A</strong> doubles its first row. <strong>B</strong> doubles its second column. Every word below gives the same diagonal matrix, with both entries equal to 8. Each edge swaps two adjacent, unlike letters.</p>
<p>After each step except the last, compare the two diagonal entries modulo 5. Each match costs one. Change the budget to see which words you can reach from <code>AABABB</code> without exceeding that cost on any word.</p>
<div id="experiment" data-budget="2"><div class="controls"><div role="group" aria-label="Maximum word cost"><strong>Budget</strong> ${counts.map((n, i) => `<button type="button" data-budget="${i}" data-count="${n}" aria-pressed="${i === 2}">${i}</button>`).join(' ')}</div>
<output aria-live="polite">20 of 20 reachable · Goal reached in 7 swaps</output></div>
<div class="scroll" tabindex="0" aria-label="Scrollable rewrite graph"><svg viewBox="0 0 791 236" role="img" aria-label="Twenty words connected by adjacent swaps. The highlighted path reaches BBABAA from AABABB.">${edges}${nodes}</svg></div>
<ol class="path">${steps}</ol>
<p class="result">The target needs budget 2. Seven swaps suffice, and each swap can change the inversion count by only one. The count must rise from 1 to 8.</p></div>
<div class="links"><a href="reference/wiki/proof-paths/">Replay the certificate →</a><a href="https://github.com/nemonesciat/TensorScript/blob/main/lean/ProofPath.lean">Read the Lean proof ↗</a></div></section>
<section id="mask-study" class="study"><div class="eyebrow">Perturbation experiment · Three questions</div>
<h2>Can a failed identity tell us the law?</h2>
<p>X, Y and Z measure how much changing the order of two derivatives changes a test value. Add that test to the slots marked 1. Each reading is the change in the Bianchi sum from the same baseline.</p>
<div class="links">${choices}<button type="button">Try a universal design</button></div>
<output aria-live="polite">Pair measurements cannot distinguish 111 from 000 modulo two. Change the last mask to 111 to recover all three responses.</output>
<div class="links"><a href="reference/wiki/reconstruction/">Why 28 of 35 designs work →</a><a href="examples/reconstruction.thm/">Read the proof</a></div>
<script type="application/json">${JSON.stringify(maskStudy)}</script><script defer src="perturbations.js"></script></section>
<section class="study"><div class="eyebrow">Theorem language · Second Bianchi identity</div>
<h2>Can a longer proof have smaller steps?</h2>
<p>Compare two Lean-checked derivations of the same curvature identity. Each bar counts signed terms before cancellation in one step. Open a proof to see which lemmas it uses, then see what survives without commuting derivatives.</p>
${tours}
<div class="links"><a class="cta" href="reference/wiki/second-bianchi/">Follow the proof →</a><a href="reference/wiki/theorem-language/">Write a lemma</a><a href="examples/second-bianchi.thm/">Source program</a></div></section>
<section class="study"><div class="eyebrow">Examples and evidence</div><h2>What did the program establish?</h2>
<div class="trio"><div><b>01 / Exact computation</b><h3>Does multiplication distribute?</h3><p>Evaluate both sides of (A + B)x = Ax + Bx on integer matrices. Then compare the calculation with a theorem over arbitrary inputs.</p><a href="reference/docs/lean/">Compare the proofs →</a></div>
<div><b>02 / Symbolic geometry</b><h3>Why does curvature cancel?</h3><p>Follow twelve curvature terms into six cancelling pairs. Lean checks the first Bianchi identity from torsion freedom and shows why symmetry at one point falls short.</p><a href="reference/wiki/first-bianchi/">Explore the proof →</a></div>
<div><b>03 / Conditional reasoning</b><h3>Which premise is missing?</h3><p>A gluing diagram has one open input. Trace the gap before treating its conclusion as established.</p><a href="examples/gluing.proof/">Inspect the proof graph →</a></div></div></section>
<section class="study"><h2>Explore the geometry in Tensor Space</h2><p>Rotate a tensor network, compare contractions or inspect a proof diagram. Use the reference below to check the mathematical rules behind each view.</p>
<div class="links"><a class="cta" href="${space}">Visit Tensor Space ↗</a><a href="${space}app.html#proofCanvas">Open proof canvas ↗</a><a href="${research}explore/">Search all projects ↗</a></div></section>
<div class="links"><a href="reference/wiki/notation/">Language notation</a><a href="reference/wiki/library/">Operator library</a><a href="reference/wiki/proof-paths/">Proof paths</a><a href="https://github.com/nemonesciat/TensorScript/blob/main/paper/TensorScript.pdf">White paper</a><a href="reference/prover/">Prover review</a><a href="reference/roadmap/">Roadmap</a></div>
<script defer src="proof-demo.js"></script>`
