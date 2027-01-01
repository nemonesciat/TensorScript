import { localPatch } from './local-patch.ts'
import { compileSeed } from './seed.ts'
import { geometricObserver } from './geometric-observer.ts'
import { compareInstruments } from './instrument.ts'
import { reconstruct } from './reconstruct.ts'
import { observeTensor, observationLean } from './observation.ts'
import { descent } from './descent.ts'
import { covers, coversLean } from './covers.ts'
import { sections } from './sections.ts'
import { arithmetic, integralDegree } from './arithmetic.ts'
import { moduleLean } from './arithmetic-lean.ts'
import { integerInput } from './module-input.ts'
import { cohomology } from './cohomology.ts'
import { cohomologyLean } from './cohomology-lean.ts'
import { analyze as analyzeQED, readGraph } from './feynman.ts'
import { replay, exportProof } from './proofs/diagram-proof.ts'
import { compareDiagrams, parseDiagram } from './diagram.ts'
import { mapLaw, mapLawLean, specializeLaw, replayMapLaw } from './proofs/map-laws.ts'
import {
  rankLeanInstance,
  linearCertificate,
  replayLinear,
  linearLean,
} from './proofs/linear-certificate.ts'
import { linearReport } from './linear.ts'
import { conform } from './proofs/conformance.ts'
import { polynomialLean } from './proofs/polynomial-lean.ts'
import { finiteEvidence, replayFiniteEvidence } from './proofs/finite.ts'
import { theoryProgram, theoryImpact, theoryDependencies } from './proofs/theories.ts'
import { theoremProgram } from './proofs/theorems.ts'
import { bianchiProof, bianchiLean } from './proofs/bianchi.ts'
import { searchPath } from './proofs/path-search.ts'
import { replayPath } from './proofs/path-replay.ts'
import { isGluing, glueFields } from './fields/gluing.ts'
import { isGeodesicAtlas, geodesicAtlas } from './fields/geodesic-atlas.ts'
import { isNeighborhood, neighborhood } from './fields/neighborhood.ts'
import { isCovariantTaylor, covariantTaylor } from './fields/covariant-taylor.ts'
import { isInspection, inspectField } from './fields/inspector.ts'
import { isLocal, localStudy } from './fields/local.ts'
import { isTopology, topology } from './fields/eversion.ts'
import { isSpacetime, spacetime } from './fields/spacetime.ts'
import { compareMetrics, readNotebook } from './notebook.ts'
import { algebra, usesAlgebra } from './algebra.ts'
import { abstractLean } from './abstract-lean.ts'
import { metricGeometry, isMetricChart } from './fields/metric-chart.ts'
import { abstractReason } from './abstract.ts'
import { isAbstract } from './language/abstract.ts'
import { mathIR } from './ir.ts'
import { discover } from './discovery.ts'
import { live } from './live.ts'
import { readCanvas, traceCanvas, canvasLean } from './proofs/canvas.ts'
import { surgeryTrace, surgeryLean } from './proofs/surgery.ts'
import { flow } from './fields/flow.ts'
import { leanInput } from './proofs/lean-input.ts'
import { geometry } from './fields/geometry.ts'
import { fieldSource, compileFields, isFieldSource, sampleField } from './fields/calculus.ts'
import { derive, symbolic, normalText } from './symbolic.ts'
import { sweep } from './sweep.ts'
import { analyze, conditionalLean } from './proofs/bounds.ts'
import { library } from './language/catalog.ts'
import { exampleFor, definition } from './language/imports.ts'
import { readFileSync, statSync } from 'node:fs'
import { compile, location, describe, literal, evaluate, print, readProgram } from './core.ts'
import { workbench } from './bridge.ts'
import { emitLean } from './lean.ts'

import { geometryIR, linkDisks } from './fields/ports.ts'
import { runWires } from './fields/wires.ts'
import { worldResults } from './fields/world.ts'
import { diskCurvature } from './fields/disk-curvature.ts'
import { tensorViews } from './fields/views.ts'
import { spectralInquiry, tensorCycles } from './spectral-inquiry.ts'
import { tensorPrice } from './tensor-price.ts'
import { chainPlacement } from './chain-placement.ts'
const usage =
  'tsr chain-placement <file.json>\ntsr spectral-inquiry <file.json>\ntsr tensor-price <file.json>\ntsr tensor-cycles <file.json>\ntsr local-patch <file.json>\ntsr seed <file.json>\ntsr geometric-observer <file.json>\ntsr instrument <file.json>\ntsr reconstruct <file.json>\ntsr observe-tensor <file.json>\ntsr observe-lean <file.json>\ntsr descent <file.sheaf>\ntsr covers <file.cover>\ntsr covers-lean <file.cover>\ntsr sections <file.sections>\ntsr sections-lean <file.sections>\ntsr module <file.tsr> <map> <prime> <power> [target]\ntsr module-lean <file.tsr> <map>\ntsr integral-cohomology <file.complex> <prime> <power>\ntsr cohomology <file.complex>\ntsr cohomology-lean <file.complex>\ntsr qed <file.qed>\ntsr theory <file.theory> [scope]\ntsr theory-lean <file.theory> [scope]\ntsr theory-deps <file.theory> <Scope.theorem>\ntsr theory-impact <file.theory> <Scope.axiom>\ntsr diagram-proof <moves.json> [source|lean]\ntsr diagram <left.tsr> [right.tsr]\ntsr map-law <file.law> [inputs.tsr]\ntsr map-law-lean <file.law> [trace.json]\ntsr replay-law <file.law> <trace.json>\ntsr linear-certificate <file.tsr> <map> [rhs]\ntsr replay-linear <file.tsr> <certificate.json>\ntsr rank-lean <file.tsr> <certificate.json>\ntsr linear-lean <file.tsr> <certificate.json>\ntsr linear <file.tsr> <map> [rhs]\ntsr conform <law.tsr> <inputs.tsr>\ntsr polynomial-lean <law.tsr>\ntsr evidence <file.tsr>\ntsr replay-evidence <file.tsr> <report.json>\ntsr theorem <file.thm>\ntsr theorem-lean <file.thm>\ntsr bianchi <file.tsr>\ntsr bianchi-lean <file.tsr>\ntsr proof-path <problem.json>\ntsr proof-replay <certificate.json> [problem.json]\ntsr wires <wires.json>\ntsr world <world.json>\ntsr disk-curvature <file.tsr>\ntsr views <file.tsr>\ntsr ports <file.tsr>\ntsr link-disks <provider.tsr> <receiver.tsr>\ntsr glue-fields <file.tsr>\ntsr geodesic-atlas <file.tsr>\ntsr neighborhood <file.tsr>\ntsr covariant-taylor <file.tsr>\ntsr inspect <file.tsr>\ntsr local <file.tsr>\ntsr topology <file.tsr>\ntsr spacetime <file.tsr>\ntsr metric <file.tsr>\ntsr abstract-lean <file.tsr>\ntsr abstract <file.tsr>\ntsr algebra <file.tsr>\ntsr ir <file.tsr|file.live>\ntsr discover <scan.json|->\ntsr compare <notebook.json|->\ntsr live <file.live|-> [t]\ntsr <proof|proof-lean> <file.proof|->\ntsr <flow-proof|flow-lean> <file.tsr|->\ntsr flow <file.tsr|->\ntsr import-lean <file.lean|->\ntsr geometry <file.tsr|->\ntsr sample <file.tsr|-> <field> <x,y[,z]> [step]\ntsr <bounds|bounds-lean> <file.bounds|-> [omit1,omit2]\ntsr library [module.name]\ntsr sweep <file.tsr|-> <space> <object>\ntsr <derive|run|check|debug|json|source|lean|workbench> <file.tsr|file.json|-> [name for debug]'
function main([command, path, focus, ...rest]) {
  if (command === 'library') {
    if (!path) return console.log(library.map((e) => e.id + ' · ' + e.title).join('\n'))
    const e = library.find((e) => e.id === path)
    if (!e) throw Error('Unknown library entry ' + path)
    return console.log(
      '# ' +
        e.formula +
        '\n# ' +
        e.assumptions +
        '\n' +
        definition(e)
          .split('\n')
          .map((s) => '# ' + s)
          .join('\n') +
        '\n' +
        exampleFor(e),
    )
  }
  if (command === '--help' || command === '-h') {
    console.log(usage)
    return
  }
  if (
    !path ||
    (command === 'module'
      ? !focus || rest.length < 2 || rest.length > 3
      : command === 'module-lean'
        ? !focus || rest.length > 0
        : command === 'integral-cohomology'
          ? !focus || rest.length !== 1
          : command === 'linear' || command === 'linear-certificate'
            ? !focus || rest.length > 1
            : command === 'rank-lean' ||
                command === 'replay-linear' ||
                command === 'linear-lean' ||
                command === 'replay-law' ||
                command === 'conform' ||
                command === 'link-disks' ||
                command === 'replay-evidence'
              ? !focus || rest.length > 0
              : command === 'sample'
                ? !focus || rest.length < 1 || rest.length > 2
                : command === 'sweep'
                  ? !focus || rest.length !== 1
                  : rest.length ||
                    (focus &&
                      ![
                        'theory',
                        'theory-lean',
                        'theory-deps',
                        'theory-impact',
                        'diagram-proof',
                        'diagram',
                        'map-law-lean',
                        'map-law',
                        'debug',
                        'bounds',
                        'bounds-lean',
                        'live',
                        'proof-replay',
                      ].includes(command)))
  )
    throw Error(usage)
  if (path !== '-' && statSync(path).size > 131072) throw Error('Input exceeds 128 KiB.')
  let raw = readFileSync(path === '-' ? 0 : path, 'utf8').replace(/^\uFEFF/, '')
  if (Buffer.byteLength(raw) > 131072) throw Error('Input exceeds 128 KiB.')
  if (command === 'chain-placement')
    return console.log(JSON.stringify(chainPlacement(JSON.parse(raw)), null, 2))
  if (command === 'spectral-inquiry' || command === 'tensor-price' || command === 'tensor-cycles') {
    const data = JSON.parse(raw)
    const result =
      command === 'tensor-price'
        ? tensorPrice(data)
        : command === 'tensor-cycles'
          ? tensorCycles(data.left, data.right)
          : spectralInquiry(data)
    return console.log(JSON.stringify(result, null, 2))
  }
  if (command === 'module' || command === 'module-lean') {
    const input = integerInput(raw, focus, rest[2])
    if (command === 'module-lean') return process.stdout.write(moduleLean(input.matrix))
    return console.log(
      JSON.stringify(
        arithmetic(input.matrix, Number(rest[0]), Number(rest[1]), input.target),
        null,
        2,
      ),
    )
  }
  if (command === 'integral-cohomology') {
    const groups = cohomology(raw).complexes.map((c) => ({
      name: c.name,
      degrees: c.degrees.map((h, i) =>
        integralDegree(
          h.dimension,
          c.degrees[i - 1]?.differential ?? [],
          h.differential,
          Number(focus),
          Number(rest[0]),
        ),
      ),
    }))
    return console.log(JSON.stringify(groups, null, 2))
  }
  if (command === 'local-patch')
    return console.log(JSON.stringify(localPatch(JSON.parse(raw)), null, 2))
  if (command === 'seed') return console.log(JSON.stringify(compileSeed(JSON.parse(raw)), null, 2))
  if (command === 'geometric-observer')
    return console.log(JSON.stringify(geometricObserver(JSON.parse(raw)), null, 2))
  if (command === 'instrument')
    return console.log(JSON.stringify(compareInstruments(JSON.parse(raw)), null, 2))
  if (command === 'reconstruct')
    return console.log(JSON.stringify(reconstruct(JSON.parse(raw)), null, 2))
  if (command === 'observe-tensor')
    return console.log(JSON.stringify(observeTensor(JSON.parse(raw)), null, 2))
  if (command === 'observe-lean') return process.stdout.write(observationLean(JSON.parse(raw)))
  if (command === 'descent') return console.log(JSON.stringify(descent(raw), null, 2))
  if (command === 'covers') return console.log(JSON.stringify(covers(raw), null, 2))
  if (command === 'covers-lean') return process.stdout.write(coversLean(raw))
  if (command === 'sections') return console.log(JSON.stringify(sections(raw), null, 2))
  if (command === 'sections-lean')
    return process.stdout.write(cohomologyLean(sections(raw).complexSource))
  if (command === 'cohomology') return console.log(JSON.stringify(cohomology(raw), null, 2))
  if (command === 'cohomology-lean') return process.stdout.write(cohomologyLean(raw))
  if (command === 'qed') {
    const report = analyzeQED(readGraph(raw))
    console.log(JSON.stringify(report, null, 2))
    if (!report.qed) process.exitCode = 1
    return
  }
  if (command === 'theory-deps') {
    if (!focus) throw Error(usage)
    return console.log(JSON.stringify(theoryDependencies(raw, focus), null, 2))
  }
  if (command === 'theory-impact') {
    if (!focus) throw Error(usage)
    return console.log(JSON.stringify(theoryImpact(raw, focus), null, 2))
  }
  if (command === 'theory' || command === 'theory-lean') {
    const t = theoryProgram(raw, focus)
    if (command === 'theory-lean') return process.stdout.write(t.lean)
    return console.log(JSON.stringify(t.report, null, 2))
  }
  if (command === 'diagram-proof') {
    const session = JSON.parse(raw)
    const { goal, pairs, left } = replay(session)
    if (!focus)
      return console.log(
        JSON.stringify(
          { goal, cancellations: pairs.length, remaining: left.map((t) => t.id) },
          null,
          2,
        ),
      )
    if (focus !== 'source' && focus !== 'lean') throw Error(usage)
    return process.stdout.write(
      exportProof(session, readFileSync(new URL('../lean/Bianchi.lean', import.meta.url), 'utf8'))[
        focus
      ],
    )
  }
  if (command === 'diagram') {
    if (focus && statSync(focus).size > 32768) throw Error('Diagram too large')
    return console.log(
      JSON.stringify(
        focus ? compareDiagrams(raw, readFileSync(focus, 'utf8')) : parseDiagram(raw),
        null,
        2,
      ),
    )
  }
  if (command === 'map-law-lean' && !focus) return process.stdout.write(mapLawLean(raw))
  if (command === 'map-law') {
    if (focus && statSync(focus).size > 131072) throw Error('Sample exceeds 128 KiB.')
    const result = focus
      ? specializeLaw(raw, readFileSync(focus, 'utf8').replace(/^\uFEFF/, ''))
      : mapLaw(raw)
    console.log(JSON.stringify(result, null, 2))
    if ('symbolic' in result ? !result.symbolic.closed || !result.exact.passed : !result.closed)
      process.exitCode = 1
    return
  }
  if (command === 'linear-certificate')
    return console.log(JSON.stringify(linearCertificate(raw, focus, rest[0]), null, 2))
  if (
    command === 'rank-lean' ||
    command === 'map-law-lean' ||
    command === 'linear-lean' ||
    command === 'replay-linear' ||
    command === 'replay-law'
  ) {
    if (statSync(focus).size > 2097152) throw Error('Certificate exceeds 2 MiB.')
    const cert = JSON.parse(readFileSync(focus, 'utf8').replace(/^\uFEFF/, ''))
    if (command === 'map-law-lean') return process.stdout.write(mapLawLean(raw, cert))
    if (command === 'rank-lean') {
      const library = readFileSync(
        new URL('../lean/mathlib/RankNullity.lean', import.meta.url),
        'utf8',
      )
      return process.stdout.write(library + '\n' + rankLeanInstance(raw, cert))
    }
    if (command === 'linear-lean') return process.stdout.write(linearLean(raw, cert))
    return console.log(
      JSON.stringify(
        command === 'replay-law' ? replayMapLaw(raw, cert) : replayLinear(raw, cert),
        null,
        2,
      ),
    )
  }
  if (command === 'linear')
    return console.log(JSON.stringify(linearReport(raw, focus, rest[0]), null, 2))
  if (command === 'polynomial-lean') return process.stdout.write(polynomialLean(raw))
  if (command === 'conform') {
    if (statSync(focus).size > 131072) throw Error('Input exceeds 128 KiB.')
    const report = conform(raw, readFileSync(focus, 'utf8').replace(/^\uFEFF/, ''))
    console.log(JSON.stringify(report, null, 2))
    if (report.claims.some((c) => !c.closed)) process.exitCode = 1
    return
  }
  if (command === 'evidence' || command === 'replay-evidence') {
    if (focus && statSync(focus).size > 2097152) throw Error('Report exceeds 2 MiB.')
    const report = focus
      ? replayFiniteEvidence(raw, JSON.parse(readFileSync(focus, 'utf8').replace(/^\uFEFF/, '')))
      : finiteEvidence(raw)
    console.log(JSON.stringify(report, null, 2))
    if (!report.passed) process.exitCode = 1
    return
  }
  if (command === 'theorem') return console.log(JSON.stringify(theoremProgram(raw).report, null, 2))
  if (command === 'theorem-lean') return process.stdout.write(theoremProgram(raw).lean)
  if (command === 'bianchi') return console.log(JSON.stringify(bianchiProof(raw), null, 2))
  if (command === 'bianchi-lean')
    return process.stdout.write(
      bianchiLean(raw, readFileSync(new URL('../lean/Bianchi.lean', import.meta.url), 'utf8')),
    )
  if (command === 'proof-path')
    return console.log(JSON.stringify(searchPath(JSON.parse(raw)), null, 2))
  if (command === 'proof-replay') {
    if (focus && statSync(focus).size > 131072) throw Error('Problem exceeds 128 KiB.')
    const expected = focus
      ? JSON.parse(readFileSync(focus, 'utf8').replace(/^\uFEFF/, ''))
      : undefined
    return console.log(JSON.stringify(replayPath(JSON.parse(raw), expected), null, 2))
  }
  if (command === 'wires') return console.log(JSON.stringify(runWires(JSON.parse(raw)), null, 2))
  if (command === 'world')
    return console.log(JSON.stringify(worldResults(JSON.parse(raw)), null, 2))
  if (command === 'disk-curvature') return console.log(JSON.stringify(diskCurvature(raw).grid()))
  if (command === 'views')
    return console.log(
      JSON.stringify(
        geometry(raw).nodes.map((n) => ({ name: n.name, ...tensorViews(n) })),
        null,
        2,
      ),
    )
  if (command === 'ports') return console.log(JSON.stringify(geometryIR(raw), null, 2))
  if (command === 'link-disks') {
    if (statSync(focus).size > 131072) throw Error('Receiver exceeds 128 KiB.')
    return console.log(linkDisks(raw, readFileSync(focus, 'utf8')))
  }
  if (command === 'ir')
    return console.log(
      JSON.stringify(mathIR(raw, path.endsWith('.live') ? 'live' : undefined), null, 2),
    )
  if (
    command === 'metric' ||
    (isMetricChart(raw) && ['check', 'derive', 'run'].includes(command))
  ) {
    const r = metricGeometry(raw)
    if (!r.compatible || !r.contracted || !r.closed) process.exitCode = 1
    return console.log(JSON.stringify(r, null, 2))
  }
  if (command === 'spacetime' || (isSpacetime(raw) && ['derive', 'run', 'check'].includes(command)))
    return console.log(JSON.stringify(spacetime(raw), null, 2))
  if (command === 'topology' || (isTopology(raw) && ['derive', 'run', 'check'].includes(command)))
    return console.log(JSON.stringify(topology(raw), null, 2))
  if (command === 'local' || (isLocal(raw) && ['derive', 'run', 'check'].includes(command)))
    return console.log(JSON.stringify(localStudy(raw), null, 2))
  if (command === 'inspect' || (isInspection(raw) && ['derive', 'run', 'check'].includes(command)))
    return console.log(JSON.stringify(inspectField(raw), null, 2))
  if (
    command === 'covariant-taylor' ||
    (isCovariantTaylor(raw) && ['derive', 'run', 'check'].includes(command))
  )
    return console.log(JSON.stringify(covariantTaylor(raw), null, 2))
  if (command === 'glue-fields' || (isGluing(raw) && ['run', 'derive', 'check'].includes(command)))
    return console.log(JSON.stringify(glueFields(raw), null, 2))
  if (
    command === 'geodesic-atlas' ||
    (isGeodesicAtlas(raw) && ['run', 'derive', 'check'].includes(command))
  )
    return console.log(JSON.stringify(geodesicAtlas(raw), null, 2))
  if (
    command === 'neighborhood' ||
    (isNeighborhood(raw) && ['derive', 'run', 'check'].includes(command))
  )
    return console.log(JSON.stringify(neighborhood(raw), null, 2))
  if (command === 'abstract-lean') return process.stdout.write(abstractLean(raw))
  if (command === 'abstract' || (isAbstract(raw) && ['run', 'check', 'derive'].includes(command))) {
    const r = abstractReason(raw)
    if (!r.closed) process.exitCode = 1
    return console.log(JSON.stringify(r, null, 2))
  }
  if (command === 'discover') {
    const scan = JSON.parse(raw)
    const samples = [...discover(scan)]
    if (!samples.some((r) => r.reading)) throw Error(samples[0].error)
    return console.log(JSON.stringify({ scan, samples }, null, 2))
  }
  if (command === 'compare') {
    const notebook = readNotebook(JSON.parse(raw))
    return console.log(JSON.stringify({ notebook, runs: compareMetrics(notebook.trial) }, null, 2))
  }
  if (command === 'live') return console.log(JSON.stringify(live(raw, Number(focus ?? 0)), null, 2))
  if (command === 'proof-lean') return process.stdout.write(canvasLean(raw))
  if (command === 'proof') {
    const graph = readCanvas(raw),
      trace = traceCanvas(graph)
    console.log(JSON.stringify({ graph, trace }, null, 2))
    if (trace.open.length) process.exitCode = 1
    return
  }
  if (command === 'flow-proof') return console.log(JSON.stringify(surgeryTrace(flow(raw)), null, 2))
  if (command === 'flow-lean') return process.stdout.write(surgeryLean(flow(raw)))
  if (command === 'flow') return console.log(JSON.stringify(flow(raw)))
  if (command === 'import-lean') return process.stdout.write(leanInput(raw))
  if (command === 'geometry') return console.log(JSON.stringify(geometry(raw), null, 2))
  if (command === 'sweep') {
    const runs = Array.from(sweep(raw, focus, rest[0]), ({ script, ...result }) => result)
    console.log(JSON.stringify(runs, null, 2))
    if (runs.some((r) => r.error || r.checks?.includes(false))) process.exitCode = 1
    return
  }
  if (command === 'bounds' || command === 'bounds-lean') {
    const disabled = focus ? focus.split(',') : []
    if (command === 'bounds-lean') return process.stdout.write(conditionalLean(raw, disabled))
    const result = analyze(raw, disabled)
    console.log(JSON.stringify(result, null, 2))
    if (!result.entailed) process.exitCode = 1
    return
  }
  if (raw.trimStart().startsWith('{')) {
    const json = JSON.parse(raw)
    if (json?.format === 'tensorscript/fields/1') raw = fieldSource(json)
  }
  if (isFieldSource(raw)) {
    const fields = compileFields(raw)
    if (command === 'sample') {
      const point = rest[0].split(',').map((x) => (x.trim() ? Number(x) : NaN)),
        h = Number(rest[1] ?? 0.01)
      return console.log(
        JSON.stringify(
          {
            chart: fields.chart,
            vars: fields.vars,
            field: focus,
            point,
            h,
            ...sampleField(fields, focus, point, h),
          },
          null,
          2,
        ),
      )
    }
    if (command === 'source') return process.stdout.write(raw)
    if (command === 'json')
      return console.log(
        JSON.stringify({ format: 'tensorscript/fields/1', source: raw, ...fields }, null, 2),
      )
    if (!['run', 'check'].includes(command))
      throw Error('Fields support run, check, sample, source and json.')
    if (command === 'run')
      for (const n of fields.nodes)
        console.log(n.name + ' · ' + n.kind + ' (' + n.components.join(', ') + ')')
    if (command === 'run' && fields.film) {
      const { area, circulation, surface, gap } = fields.film
      console.log(
        'NUMERICAL · area ' +
          area +
          ' · circulation ' +
          circulation +
          ' · surface ' +
          surface +
          ' · gap ' +
          gap,
      )
    }
    if (command === 'run' && fields.integral) {
      const { circulation, surface, gap } = fields.integral
      console.log(
        'NUMERICAL · circulation ' + circulation + ' · surface ' + surface + ' · gap ' + gap,
      )
    }
    for (const c of fields.checks) {
      console.log((c.pass ? 'EXACT' : 'FAILED') + ' · ' + c.left + ' = ' + c.right)
      if (!c.pass) process.exitCode = 1
    }
    return
  }
  if (command === 'sample') throw Error('Sample requires a chart.')
  const p = raw.trimStart().startsWith('{') ? readProgram(JSON.parse(raw)) : compile(raw)
  if (command === 'algebra' || (usesAlgebra(p) && ['derive', 'run', 'check'].includes(command))) {
    const result = algebra(p)
    if (result.checks.some((c) => !c.closed)) process.exitCode = 1
    return console.log(JSON.stringify(result, null, 2))
  }
  switch (command) {
    case 'source':
      return console.log(print(p))
    case 'json':
      return console.log(JSON.stringify(p, null, 2))
    case 'lean':
      return process.stdout.write(emitLean(p))
    case 'workbench':
      return console.log(workbench(p))
    case 'derive': {
      const results = derive(p)
      console.log(JSON.stringify(results, null, 2))
      if (results.some((d) => d.action === 'prove' && d.normal.length)) process.exitCode = 1
      return
    }
    case 'run':
    case 'debug':
    case 'check':
      break
    default:
      throw Error(usage)
  }
  if (symbolic(p)) {
    if (focus) throw Error('Use derive for symbolic term paths.')
    for (const d of derive(p)) {
      const proof = d.action === 'prove'
      console.log(
        'Line ' + d.line + ' · ' + d.action + ' ' + d.left + (proof ? ' = ' + d.right : ''),
      )
      if (d.action === 'expand')
        for (const t of d.terms)
          console.log((t.sign < 0 ? '- ' : '+ ') + (t.word.join(' ∘ ') || '𝟙'))
      else
        console.log(
          d.pairs.length + ' cancellations · ' + (proof ? 'residual ' : '') + normalText(d),
        )
      if (proof) {
        console.log(
          d.normal.length ? 'OPEN · ordered terms remain' : 'DERIVED · associative linear maps',
        )
        if (d.normal.length) process.exitCode = 1
      }
    }
    return
  }
  const result = evaluate(p)
  if (command === 'run') console.log(JSON.stringify(result, null, 2))
  if (command === 'debug') {
    const keep = new Set()
    if (focus) {
      if (!Object.hasOwn(result.values, focus)) throw Error('Unknown object ' + focus)
      keep.add(focus)
      for (const node of p.nodes.slice().reverse()) {
        if (keep.has(node.name) && !literal(node.op)) node.args.forEach((a) => keep.add(a))
      }
    }
    for (const n of p.nodes)
      if (!focus || keep.has(n.name)) {
        console.log(
          location(n) +
            ' · ' +
            n.name +
            ' : ' +
            describe(p, n) +
            ' = ' +
            n.op +
            '(' +
            n.args.join(', ') +
            ') → [' +
            result.values[n.name].join(', ') +
            ']',
        )
      }
  }
  if (command !== 'run') {
    if (!p.checks.length) console.log('Well typed · no assertions')
    for (const [i, a] of p.checks.entries()) {
      const label = 'line ' + a.line + ' · ' + (a.quantifier ?? '') + ' ' + a.left + ' = ' + a.right
      if (a.quantifier === 'exists') {
        const j = result.values[a.left].findIndex((v, k) => v === result.values[a.right][k])
        console.log(
          (j < 0 ? 'FAIL · no witness ' : 'PASS · witness at component ' + (j + 1) + ' ') + label,
        )
      } else if (result.checks[i]) console.log('PASS ' + label)
      else {
        const l = result.values[a.left],
          r = result.values[a.right],
          k = l.findIndex((v, j) => v !== r[j])
        console.log(
          'FAIL ' +
            label +
            ' · component ' +
            (k + 1) +
            ' differs (' +
            l[k] +
            ' versus ' +
            r[k] +
            ')',
        )
      }
    }
  }
  if (result.checks.includes(false)) process.exitCode = 1
}
try {
  main(process.argv.slice(2))
} catch (err) {
  console.error(err.message)
  process.exitCode = 2
}
