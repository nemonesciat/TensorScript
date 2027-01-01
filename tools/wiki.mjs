import {descent} from '../src/descent.ts'
import {covers} from '../src/covers.ts'
import {sections as sectionReport} from '../src/sections.ts'
import {cohomology} from '../src/cohomology.ts'
import {analyze as analyzeQED,readGraph} from '../src/feynman.ts'
import { theoryProgram } from '../src/proofs/theories.ts'
import { theoremProgram } from '../src/proofs/theorems.ts'
import { bianchiProof } from '../src/proofs/bianchi.ts'
import fs from 'node:fs'
import ts from 'typescript'
import { compile, evaluate } from '../src/core.ts'
import { operations } from '../src/language/syntax.ts'
import { library } from '../src/language/catalog.ts'
import { exampleFor, definition } from '../src/language/imports.ts'
import { abstractReason } from '../src/abstract.ts'
import { isGluing, glueFields } from '../src/fields/gluing.ts'
import { isGeodesicAtlas, geodesicAtlas } from '../src/fields/geodesic-atlas.ts'
import { isNeighborhood, neighborhood } from '../src/fields/neighborhood.ts'
import { isCovariantTaylor, covariantTaylor } from '../src/fields/covariant-taylor.ts'
import { isInspection, inspectField } from '../src/fields/inspector.ts'
import { isLocal, localStudy } from '../src/fields/local.ts'
import { isTopology, topology } from '../src/fields/eversion.ts'
import { isSpacetime, spacetime } from '../src/fields/spacetime.ts'
import { isMetricChart, metricGeometry } from '../src/fields/metric-chart.ts'
import { isAbstract } from '../src/language/abstract.ts'
import { compileFields, isFieldSource } from '../src/fields/calculus.ts'
import { readCanvas, traceCanvas } from '../src/proofs/canvas.ts'
import { labs } from '../src/fields/live.ts'
import { live } from '../src/live.ts'
import { flow } from '../src/fields/flow.ts'
import { geometry } from '../src/fields/geometry.ts'
import { analyze } from '../src/proofs/bounds.ts'
import { algebra, usesAlgebra } from '../src/algebra.ts'
import { derive, symbolic } from '../src/symbolic.ts'
const read = (f) => fs.readFileSync(f, 'utf8').replaceAll('\r\n', '\n')
const version = JSON.parse(read('package.json')).version
const base = 'https://github.com/nemonesciat/TensorScript'
const link = (label, file) => '[' + label + '](' + base + '/blob/main/' + file + ')'
const pages = new Map(),
  index = [],
  sets = new Map()
const code = (s) => '\n\n```text\n' + s.trim() + '\n```\n'
pages.set('Reference-Manual', read('MANUAL.md'))
pages.set('Reference-Manual-II', read('MANUAL-II.md'))
pages.set('Reference-Manual-III', read('MANUAL-III.md'))
const writers = new Map()
for (const f of fs.readdirSync('tools/wiki').filter((f) => f.endsWith('.md')))
  pages.set(f.slice(0, -3), read('tools/wiki/' + f))
const heading = (name) => (name === 'End' ? 'End type' : name)
const slug = (name) => heading(name).toLowerCase().replaceAll(' ', '-')
function add(name, page, section = '') {
  const anchor = section ? '#' + slug(section) : ''
  index.push({ name, page, anchor })
}
const example = (f) => read('examples/' + f)
const chapter = (id, title, file, ex, intro) => {
  const fileName = ex.endsWith('.bounds') ? ex : ex + '.tsr'
  const src = 'src/' + file + (file.endsWith('mjs') ? '' : '.ts')
  const entries = new Map()
  sets.set(id, entries)
  writers.set(id, () =>
    [
      '# ' + title,
      intro,
      '## In this chapter',
      [...entries.keys()].map((n) => '[' + n + '](#' + slug(n) + ')').join(' · '),
      ...Array.from(
        entries,
        ([name, [syntax, note]]) => '## ' + heading(name) + '\n\n`' + syntax + '`\n\n' + note,
      ),
      '## Worked program',
      link(fileName, 'examples/' + fileName) + ' · ' + link('Implementation', src),
      code(example(fileName)),
    ].join('\n\n'),
  )
  return entries
}
let current, id
for (const line of read('tools/wiki/entries.txt').trim().split('\n')) {
  const row = line.split('|').map((x) => x.replaceAll('¦', '|'))
  if (row.length === 5) {
    id = row[0]
    current = chapter(...row)
    continue
  }
  if (row.length !== 3 || !row.every(Boolean) || current.has(row[0]))
    throw Error('Check entry ' + line)
  current.set(row[0], row.slice(1))
  add(row[0], id, row[0])
}
for (const [key, write] of writers) pages.set(key, write())
function requireNames(chapter, names) {
  for (const name of names)
    if (!sets.get(chapter).has(name)) throw Error('Missing ' + chapter + ' entry for ' + name)
}
requireNames('Exact', operations)
const graph = read('src/language/types.ts')
  .split('export type Op =')[1]
  .split('export type Wire')[0]
requireNames(
  'Exact',
  [...graph.matchAll(/'(\w+)'/g)].map((x) => x[1]).filter((x) => x !== 'symbol'),
)
// Find dispatch names in both direct comparisons and literal inclusion lists.
function dispatched(file) {
  const source = read(file)
  return [...source.matchAll(/\bop\s*===\s*'(\w+)'/g)]
    .map((m) => m[1])
    .concat(
      [...source.matchAll(/\[([^\[\]]+)\]\.includes\(op\)/g)].flatMap((m) =>
        [...m[1].matchAll(/'(\w+)'/g)].map((k) => k[1]),
      ),
    )
}
requireNames('Frames', dispatched('src/fields/geometry.ts'))
requireNames('Charts', [
  'surface',
  'stokes',
  ...dispatched('src/fields/calculus.ts'),
  ...dispatched('src/fields/exterior.ts'),
])
requireNames(
  'Commands',
  [...read('src/cli.mjs').matchAll(/(?:command === |case )'([\w-]+)'/g)]
    .map((m) => m[1])
    .filter((n) => !n.startsWith('-')),
)
requireNames(
  'Charts',
  [...read('src/fields/calculus.ts').matchAll(/(?:^\s*\['|labels\.set\(')(\w+)'/gm)]
    .map((m) => m[1])
    .filter((n) => n !== 'wedge'),
)
requireNames(
  'Frames',
  [...read('src/fields/jets.ts').matchAll(/token === '(\w+)'/g)].map((m) => m[1]),
)
for (const [name, page] of pages) {
  for (const block of page.matchAll(/```live\n([\s\S]*?)\n```/g)) live(block[1], 0)
  if (writers.has(name)) continue // Example files are checked by domain below.
  for (const block of page.matchAll(/```text\n([\s\S]*?)\n```/g)) {
    if (block[1].startsWith('patch ')) {descent(block[1]);continue}
    if (block[1].startsWith('coarse = ')) {covers(block[1]);continue}
    if (name === 'First-Bianchi') {
      bianchiProof(block[1])
      continue
    }
    if (isGluing(block[1])) {
      glueFields(block[1])
      continue
    }
    if (isGeodesicAtlas(block[1])) {
      geodesicAtlas(block[1])
      continue
    }
    if (block[1].startsWith('flow =')) {
      flow(block[1])
      continue
    }
    const r = evaluate(compile(block[1]))
    if (r.checks.includes(false)) throw Error('Broken walkthrough ' + name)
  }
}
const list = []
for (const entry of library) {
  const key = 'Library-' + entry.id.replace('.', '-')
  const src = exampleFor(entry),
    program = compile(src),
    result = evaluate(program)
  if (result.checks.includes(false)) throw Error('Failed library example ' + entry.id)
  const origin = read('src/language/domains.ts').includes("id: '" + entry.id + "'")
    ? 'domains'
    : 'catalog'
  const output = program.nodes
    .filter((n) => /^[A-Za-z]\w*$/.test(n.name))
    .map((n) => n.name + ' = [' + result.values[n.name].join(', ') + ']')
  pages.set(
    key,
    [
      '# ' + entry.id + ' · ' + entry.title,
      entry.formula,
      '## Assumptions',
      entry.assumptions,
      '## Definition',
      'The following expansion uses V and, where needed, W as space names. Choose the corresponding declarations in your program.' +
        code(definition(entry)),
      '## Runnable example',
      code(src),
      '## Computed result',
      'Top-level values in row-major order' + code(output.join('\n')),
      (result.checks.length
        ? result.checks.length === 1
          ? 'One example check passed.'
          : result.checks.length + ' example checks passed.'
        : 'The example evaluates without assertions.') +
        ' This evaluates the displayed inputs only.',
      '[Library index](Library.md) · ' +
        link('Offline definition', 'src/language/' + origin + '.ts') +
        ' · [Import rules](Definitions.md#import)',
    ].join('\n\n'),
  )
  list.push('- [' + entry.id + '](' + key + '.md) · ' + entry.title)
  add(entry.id, key)
}
pages.set(
  'Library',
  '# Imported mathematics\n\nDeclare spaces before imports. The optional alias changes the local name. Each entry gives the assumptions, actual function body, example and computed values. Imports resolve offline.\n\n' +
    list.sort().join('\n') +
    '\n\nThe library works on exact integer components. For instance, forms.exterior takes supplied derivative data. In [polynomial charts](Charts.md), d differentiates expressions. In [frames](Frames.md), the metric and connection can be derived from formulas.',
)
for (const name of ['checkScan', 'parameterSource', 'discover', 'observe', 'refineScan', 'scanCsv'])
  add(name, 'Discovery')
for (const name of ['newNotebook', 'readNotebook', 'compareMetrics', 'metricCsv'])
  add(name, 'Notebook')
for (const name of labs.keys()) add(name, 'Live-Labs')
add('neckpinch', 'Ricci-Flow')
add('surgery', 'Ricci-Flow')
add('continueFlow', 'Ricci-Flow')

const examples = []
for (const f of fs
  .readdirSync('examples')
  .filter((f) => /\.(tsr|bounds|proof|live|thm|theory|qed|complex|sections|cover|sheaf)$/.test(f))
  .sort()) {
  const src = example(f),
    first = src.replace(/#[^\n]*/g, '').trim()
  let mode, caption
  if(f.endsWith('.sheaf')){mode='descent';caption='Global section dimension · '+descent(src).basis.length}else if(f.endsWith('.cover')){mode='covers';caption='Fine overlap data · '+covers(src).probe.status}else if(f.endsWith('.sections')){mode='sections';caption='Joint section space · dimension '+sectionReport(src).survivors}else if(f.endsWith('.complex')){mode='cohomology';caption='Rational complexes · '+cohomology(src).complexes.map(c=>c.name).join(', ')}else if(f.endsWith('.qed')){mode='qed';const result=analyzeQED(readGraph(src));if(!result.qed)throw Error('Invalid QED example');caption='QED · '+result.loops+' independent loops'}else if (f.endsWith('.theory')) {
    mode = 'theory'
    caption = 'Scoped assumptions · ' + theoryProgram(src).report.theories.map(t=>t.name).join(', ')
  } else if (f.endsWith('.thm')) {
    mode = 'theorem'
    caption = 'Symbolically checked equations · ' + theoremProgram(src).report.targets.map(t=>t.name).join(', ')
  } else if (f.endsWith('.live')) {
    mode = 'live'
    caption = live(src, 0).nodes.length + ' live nodes'
  } else if (f.endsWith('.proof')) {
    mode = 'proof'
    const t = traceCanvas(readCanvas(src))
    caption = t.status + ' · ' + t.open.length + ' open inputs'
  } else if (first.startsWith('flow =')) {
    mode = 'flow'
    caption = flow(src).frames.length + ' frames'
  } else if (f.endsWith('.bounds')) {
    mode = 'bounds'
    caption = analyze(src).entailed ? 'Conditional goal follows' : 'Open goal'
  } else if (first.startsWith('frame ')) {
    mode = 'geometry'
    caption = geometry(src).nodes.length + ' numerical nodes'
  } else if (isGluing(src)) {
    mode = 'glueFields'
    caption = glueFields(src).status + ' on chart overlaps'
  } else if (isGeodesicAtlas(src)) {
    mode = 'geodesicAtlas'
    caption = geodesicAtlas(src).result?.compatible
      ? 'Compatible at the probe'
      : 'Unresolved or conflicting'
  } else if (isNeighborhood(src)) {
    mode = 'neighborhood'
    caption = neighborhood(src).fan.length + ' geodesic rays'
  } else if (isCovariantTaylor(src)) {
    mode = 'covariantTaylor'
    caption = 'Covariant order ' + covariantTaylor(src).plan.order
  } else if (isInspection(src)) {
    mode = 'inspection'
    caption = inspectField(src).results.length + ' Taylor probes'
  } else if (isLocal(src)) {
    mode = 'local'
    caption = 'Jacobian rank ' + localStudy(src).patch.rank
  } else if (isTopology(src)) {
    mode = 'topology'
    caption = 'Area ratio ' + topology(src).area.toPrecision(5)
  } else if (isSpacetime(src)) {
    mode = 'spacetime'
    caption = spacetime(src).symbolic.vacuum ? 'Vacuum identity' : 'Radial curvature'
  } else if (isMetricChart(src)) {
    mode = 'metric'
    caption = metricGeometry(src).closed ? 'Zero divergence on metric domain' : 'Open'
  } else if (isAbstract(src)) {
    mode = 'abstract'
    caption = abstractReason(src).closed ? 'Closed under assumptions' : 'Open'
  } else if (isFieldSource(src)) {
    mode = 'run'
    const p = compileFields(src)
    caption =
      p.nodes.length +
      ' polynomial fields' +
      (p.integral || p.film ? ' and numerical integration' : '')
  } else {
    const p = compile(src)
    if (usesAlgebra(p)) {
      mode = 'algebra'
      const count = algebra(p).checks.length
      caption = count + (count === 1 ? ' polynomial check' : ' polynomial checks')
    } else if (symbolic(p)) {
      mode = 'derive'
      caption = derive(p).length + ' formal requests'
    } else {
      mode = 'run'
      caption =
        evaluate(p)
          .checks.map((b) => (b ? 'pass' : 'fail'))
          .join(', ') || 'Exact calculation'
    }
  }
  examples.push('| ' + link(f, 'examples/' + f) + ' | `' + mode + '` | ' + caption + ' |')
}
pages.set(
  'Examples',
  '# Example atlas\n\nUse Node 24 from the repository root. Replace the command and file in `node src/cli.mjs run examples/pullback.tsr`. A failed check can be useful as a counterexample.\n\n| Source | Command | What to expect |\n| --- | --- | --- |\n' +
    examples.join('\n'),
)
const api = [
  '# Implementation directory',
  'These are TypeScript exports, including internal helpers. For names accepted in .tsr source, use the [language index](Index.md). Follow a symbol to its declaration. The [execution guide](Execution.md) explains the public workflow.',
]
const files = fs
  .readdirSync('src', { recursive: true })
  .map((f) => f.replaceAll('\\', '/'))
  .filter((f) => f.endsWith('.ts'))
  .sort()
for (const name of files) {
  const file = 'src/' + name,
    source = read(file)
  const module = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true)
  const rows = []
  for (const stmt of module.statements) {
    if (!stmt.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) continue
    const items = ts.isVariableStatement(stmt) ? stmt.declarationList.declarations : [stmt]
    for (const d of items) {
      if (!d.name) continue
      const line = module.getLineAndCharacterOfPosition(d.getStart()).line + 1
      const fn = ts.isFunctionDeclaration(d)
        ? d
        : d.initializer && ts.isArrowFunction(d.initializer)
          ? d.initializer
          : null
      const kind = fn ? 'function' : ts.isTypeAliasDeclaration(d) ? 'type' : 'value'
      const args = fn
        ? '(' +
          fn.parameters
            .map((p) => p.name.getText() + (p.questionToken || p.initializer ? '?' : ''))
            .join(', ') +
          ')'
        : ''
      rows.push('- ' + link('`' + d.name.getText() + args + '`', file + '#L' + line) + ' · ' + kind)
    }
  }
  if (rows.length) api.push('## ' + heading(name) + '\n\n' + rows.join('\n'))
}
pages.set('Implementation', api.join('\n\n'))
pages.set(
  'Index',
  '# Language index\n\nChoose the section matching your source. Names are case-sensitive. Some entries describe syntax or internal graph concepts. For imported definitions use the complete dotted name.\n\n' +
    index
      .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
      .map(
        ({ name, page, anchor }) =>
          '- [' +
          name +
          '](' +
          page +
          '.md' +
          anchor +
          ') · ' +
          (page.startsWith('Library-') ? 'Library' : page),
      )
      .join('\n'),
)
const nav =
  '[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)'
const check = process.argv.includes('--check'),
  stage = process.argv.includes('--stage')
const out = stage ? 'wiki-export' : 'wiki'
fs.mkdirSync(out, { recursive: true })
const clean = (s) =>
  s
    .trim()
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n') + '\n'
const sections = new Map()
for (const [key, body] of pages) {
  const anchors = new Set()
  for (const [, title] of body.matchAll(/^## (.+)$/gm)) {
    const anchor = title.toLowerCase().replaceAll(' ', '-')
    if (anchors.has(anchor)) throw Error('Duplicate heading in ' + key + ' · ' + title)
    anchors.add(anchor)
  }
  sections.set(key, anchors)
}
for (const [key, body] of pages) {
  let page = clean(
    body +
      '\n\n---\n\n' +
      nav +
      '\n\nTensorScript ' +
      version +
      ' · ' +
      link('Maintain this reference', 'CONTRIBUTING.md'),
  )
  page = page.replace(/\]\(([\w-]+)\.md(#[\w-]+)?\)/g, (full, target, hash) => {
    if (!pages.has(target) || (hash && !sections.get(target).has(hash.slice(1))))
      throw Error(key + ' links to missing ' + target + (hash ?? ''))
    return stage ? '](' + base + '/wiki/' + target + (hash ?? '') + ')' : full
  })
  const path = out + '/' + key + '.md'
  if (check) {
    if (!fs.existsSync(path) || read(path) !== page)
      throw Error('Stale ' + path + '. Run npm run wiki.')
  } else fs.writeFileSync(path, page)
}
if (check)
  for (const f of fs.readdirSync(out))
    if (f.endsWith('.md') && !pages.has(f.slice(0, -3))) throw Error('Review obsolete page ' + f)
console.log(
  pages.size +
    ' pages, ' +
    index.length +
    ' index entries, ' +
    library.length +
    ' library definitions, ' +
    examples.length +
    ' examples',
)
