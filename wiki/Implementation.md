# Implementation directory

These are TypeScript exports, including internal helpers. For names accepted in .tsr source, use the [language index](Index.md). Follow a symbol to its declaration. The [execution guide](Execution.md) explains the public workflow.

## abstract-lean.ts

- [`abstractLean(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/abstract-lean.ts#L5) · function

## abstract.ts

- [`abstractReason(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/abstract.ts#L53) · function

## algebra-examples.ts

- [`algebraExamples`](https://github.com/nemonesciat/TensorScript/blob/main/src/algebra-examples.ts#L1) · value

## algebra.ts

- [`usesAlgebra(p)`](https://github.com/nemonesciat/TensorScript/blob/main/src/algebra.ts#L18) · function
- [`algebra(program)`](https://github.com/nemonesciat/TensorScript/blob/main/src/algebra.ts#L83) · function
- [`algebraAt(program, variables?, visit?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/algebra.ts#L88) · function

## arithmetic-lean.ts

- [`moduleLean(rows)`](https://github.com/nemonesciat/TensorScript/blob/main/src/arithmetic-lean.ts#L3) · function

## arithmetic.ts

- [`integralModule(rows)`](https://github.com/nemonesciat/TensorScript/blob/main/src/arithmetic.ts#L142) · function
- [`localModule(global, p, k, target?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/arithmetic.ts#L173) · function
- [`arithmetic(rows, p, k, target?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/arithmetic.ts#L258) · function
- [`integralDegree(n, incoming, outgoing, p, k)`](https://github.com/nemonesciat/TensorScript/blob/main/src/arithmetic.ts#L270) · function

## atlas-examples.ts

- [`atlasExamples`](https://github.com/nemonesciat/TensorScript/blob/main/src/atlas-examples.ts#L1) · value

## bianchi.ts

- [`bianchiExamples`](https://github.com/nemonesciat/TensorScript/blob/main/src/bianchi.ts#L1) · value

## binary-policy.ts

- [`binaryPolicy(answers, costs)`](https://github.com/nemonesciat/TensorScript/blob/main/src/binary-policy.ts#L3) · function

## bridge.ts

- [`example`](https://github.com/nemonesciat/TensorScript/blob/main/src/bridge.ts#L4) · value
- [`pullbackExample`](https://github.com/nemonesciat/TensorScript/blob/main/src/bridge.ts#L15) · value
- [`workbench(input)`](https://github.com/nemonesciat/TensorScript/blob/main/src/bridge.ts#L41) · function
- [`functionExample`](https://github.com/nemonesciat/TensorScript/blob/main/src/bridge.ts#L117) · value

## chain-placement.ts

- [`chainPlacement(input)`](https://github.com/nemonesciat/TensorScript/blob/main/src/chain-placement.ts#L14) · function

## cohomology-examples.ts

- [`cohomologyExamples`](https://github.com/nemonesciat/TensorScript/blob/main/src/cohomology-examples.ts#L1) · value

## cohomology-lean.ts

- [`cohomologyLean(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/cohomology-lean.ts#L4) · function

## cohomology.ts

- [`cohomology(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/cohomology.ts#L160) · function

## connection-examples.ts

- [`connectionExamples`](https://github.com/nemonesciat/TensorScript/blob/main/src/connection-examples.ts#L1) · value

## core.ts

- [`matches(expected, actual)`](https://github.com/nemonesciat/TensorScript/blob/main/src/core.ts#L33) · function
- [`callLabel(frame)`](https://github.com/nemonesciat/TensorScript/blob/main/src/core.ts#L53) · function
- [`location(n)`](https://github.com/nemonesciat/TensorScript/blob/main/src/core.ts#L57) · function
- [`readProgram(value)`](https://github.com/nemonesciat/TensorScript/blob/main/src/core.ts#L66) · function
- [`print(program)`](https://github.com/nemonesciat/TensorScript/blob/main/src/core.ts#L147) · function
- [`evaluate(program)`](https://github.com/nemonesciat/TensorScript/blob/main/src/core.ts#L165) · function
- [`explain(program, name, index)`](https://github.com/nemonesciat/TensorScript/blob/main/src/core.ts#L170) · function

## covariant-examples.ts

- [`covariantExamples`](https://github.com/nemonesciat/TensorScript/blob/main/src/covariant-examples.ts#L1) · value

## cover-examples.ts

- [`coverExamples`](https://github.com/nemonesciat/TensorScript/blob/main/src/cover-examples.ts#L1) · value

## covers.ts

- [`covers(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/covers.ts#L61) · function
- [`coversLean(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/covers.ts#L147) · function

## descent-examples.ts

- [`descentExamples`](https://github.com/nemonesciat/TensorScript/blob/main/src/descent-examples.ts#L1) · value

## descent.ts

- [`descent(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/descent.ts#L40) · function

## diagram.ts

- [`Factor`](https://github.com/nemonesciat/TensorScript/blob/main/src/diagram.ts#L5) · type
- [`Diagram`](https://github.com/nemonesciat/TensorScript/blob/main/src/diagram.ts#L6) · type
- [`signed(axis, id)`](https://github.com/nemonesciat/TensorScript/blob/main/src/diagram.ts#L7) · function
- [`boundary(d)`](https://github.com/nemonesciat/TensorScript/blob/main/src/diagram.ts#L10) · function
- [`expression(d)`](https://github.com/nemonesciat/TensorScript/blob/main/src/diagram.ts#L17) · function
- [`source(d)`](https://github.com/nemonesciat/TensorScript/blob/main/src/diagram.ts#L28) · function
- [`parseDiagram(text)`](https://github.com/nemonesciat/TensorScript/blob/main/src/diagram.ts#L74) · function
- [`diagramLaw(left, right)`](https://github.com/nemonesciat/TensorScript/blob/main/src/diagram.ts#L78) · function
- [`replayDiagram(left, right, perm)`](https://github.com/nemonesciat/TensorScript/blob/main/src/diagram.ts#L127) · function
- [`compareDiagrams(left, right)`](https://github.com/nemonesciat/TensorScript/blob/main/src/diagram.ts#L164) · function

## discovery.ts

- [`Scan`](https://github.com/nemonesciat/TensorScript/blob/main/src/discovery.ts#L3) · type
- [`rankExample`](https://github.com/nemonesciat/TensorScript/blob/main/src/discovery.ts#L13) · value
- [`Reading`](https://github.com/nemonesciat/TensorScript/blob/main/src/discovery.ts#L23) · type
- [`Observation`](https://github.com/nemonesciat/TensorScript/blob/main/src/discovery.ts#L25) · type
- [`Sample`](https://github.com/nemonesciat/TensorScript/blob/main/src/discovery.ts#L35) · type
- [`checkScan(raw)`](https://github.com/nemonesciat/TensorScript/blob/main/src/discovery.ts#L36) · function
- [`parameterSource(s, x)`](https://github.com/nemonesciat/TensorScript/blob/main/src/discovery.ts#L64) · function
- [`observe({ value: a, shape }, tol)`](https://github.com/nemonesciat/TensorScript/blob/main/src/discovery.ts#L99) · function
- [`refineScan(input, index, between?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/discovery.ts#L180) · function
- [`discover(input, evaluate?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/discovery.ts#L194) · function
- [`scanCsv(rows)`](https://github.com/nemonesciat/TensorScript/blob/main/src/discovery.ts#L232) · function

## discoveryGeometry.ts

- [`lengthOf(p, dict)`](https://github.com/nemonesciat/TensorScript/blob/main/src/discoveryGeometry.ts#L5) · function
- [`proposals(alphabet, depth)`](https://github.com/nemonesciat/TensorScript/blob/main/src/discoveryGeometry.ts#L14) · function
- [`discover(history, policy)`](https://github.com/nemonesciat/TensorScript/blob/main/src/discoveryGeometry.ts#L23) · function
- [`geometry(lib, distances?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/discoveryGeometry.ts#L70) · function

## discoveryGuard.ts

- [`methods`](https://github.com/nemonesciat/TensorScript/blob/main/src/discoveryGuard.ts#L10) · value
- [`Policy`](https://github.com/nemonesciat/TensorScript/blob/main/src/discoveryGuard.ts#L12) · type
- [`uniform(m)`](https://github.com/nemonesciat/TensorScript/blob/main/src/discoveryGuard.ts#L13) · function
- [`bound(c, m)`](https://github.com/nemonesciat/TensorScript/blob/main/src/discoveryGuard.ts#L18) · function
- [`discover(history, policy, calibrate?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/discoveryGuard.ts#L58) · function
- [`specialize(samples)`](https://github.com/nemonesciat/TensorScript/blob/main/src/discoveryGuard.ts#L92) · function
- [`leanBank(bank)`](https://github.com/nemonesciat/TensorScript/blob/main/src/discoveryGuard.ts#L100) · function

## dissection.ts

- [`dissectionSource(sizes, components, slot, direction)`](https://github.com/nemonesciat/TensorScript/blob/main/src/dissection.ts#L41) · function
- [`ProjectionStep`](https://github.com/nemonesciat/TensorScript/blob/main/src/dissection.ts#L81) · type
- [`compareRoutes(sizes, components, a, b)`](https://github.com/nemonesciat/TensorScript/blob/main/src/dissection.ts#L85) · function

## feynman-atlas.ts

- [`atlas`](https://github.com/nemonesciat/TensorScript/blob/main/src/feynman-atlas.ts#L70) · value

## feynman.ts

- [`particles`](https://github.com/nemonesciat/TensorScript/blob/main/src/feynman.ts#L2) · value
- [`Particle`](https://github.com/nemonesciat/TensorScript/blob/main/src/feynman.ts#L3) · type
- [`Point`](https://github.com/nemonesciat/TensorScript/blob/main/src/feynman.ts#L4) · type
- [`Edge`](https://github.com/nemonesciat/TensorScript/blob/main/src/feynman.ts#L5) · type
- [`Graph`](https://github.com/nemonesciat/TensorScript/blob/main/src/feynman.ts#L6) · type
- [`readGraph(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/feynman.ts#L7) · function
- [`graphSource(g)`](https://github.com/nemonesciat/TensorScript/blob/main/src/feynman.ts#L33) · function
- [`momentum(flow)`](https://github.com/nemonesciat/TensorScript/blob/main/src/feynman.ts#L47) · function
- [`analyze(input)`](https://github.com/nemonesciat/TensorScript/blob/main/src/feynman.ts#L139) · function
- [`gammaTrace(labels)`](https://github.com/nemonesciat/TensorScript/blob/main/src/feynman.ts#L237) · function
- [`vacuumShift(ratio, n?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/feynman.ts#L260) · function

## fields/atlas.ts

- [`Stamp`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/atlas.ts#L6) · type
- [`edges`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/atlas.ts#L7) · value
- [`Edge`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/atlas.ts#L8) · type
- [`boundary(edge, t)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/atlas.ts#L10) · function
- [`seam(from, to, end, start, exit, entry, sign)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/atlas.ts#L17) · function
- [`compose2(after, before)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/atlas.ts#L51) · function
- [`paintScale([u, v], stamps)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/atlas.ts#L66) · function
- [`painted(frame, point, stamps)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/atlas.ts#L76) · function

## fields/calculus.ts

- [`FieldProgram`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/calculus.ts#L16) · type
- [`isFieldSource(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/calculus.ts#L73) · function
- [`compileFields(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/calculus.ts#L76) · function
- [`sampleField(program, name, point, h)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/calculus.ts#L227) · function
- [`fieldReport(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/calculus.ts#L270) · function
- [`fieldSource(report)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/calculus.ts#L273) · function
- [`patchSampler(program)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/calculus.ts#L280) · function
- [`filmSampler(program)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/calculus.ts#L289) · function

## fields/charts.ts

- [`transition(source, target, expressions)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/charts.ts#L6) · function
- [`pullback(target, chart)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/charts.ts#L28) · function
- [`reframe(value, map, reverse?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/charts.ts#L71) · function
- [`pairing(a, v)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/charts.ts#L106) · function

## fields/covariant-taylor.ts

- [`isCovariantTaylor(s)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/covariant-taylor.ts#L7) · function
- [`covariantPlan(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/covariant-taylor.ts#L8) · function
- [`covariantSource(p)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/covariant-taylor.ts#L60) · function
- [`covariantTaylor(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/covariant-taylor.ts#L202) · function

## fields/delay.ts

- [`ticks`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/delay.ts#L2) · value
- [`tickAt(t)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/delay.ts#L3) · function
- [`clockAt(k)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/delay.ts#L4) · function
- [`delayed(op)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/delay.ts#L5) · function
- [`ReadDelay`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/delay.ts#L6) · type
- [`replay(source, t, frame)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/delay.ts#L9) · function
- [`inducedMetric(v, gain)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/delay.ts#L41) · function
- [`raiseMetric(g, a)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/delay.ts#L48) · function

## fields/diagram.ts

- [`Site`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/diagram.ts#L7) · type
- [`Arrival`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/diagram.ts#L8) · type
- [`Located`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/diagram.ts#L9) · type
- [`wireSeries(field, source, to, steps)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/diagram.ts#L53) · function
- [`wireTransport(field, from, to, steps)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/diagram.ts#L69) · function
- [`vertex(field, site, op, args, steps, spend)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/diagram.ts#L195) · function

## fields/differential.ts

- [`scalarDerivatives(f, inverse, gamma)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/differential.ts#L6) · function
- [`fieldSample(field, m, formulas, scalar)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/differential.ts#L15) · function
- [`divergence(derivative)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/differential.ts#L51) · function

## fields/direction.ts

- [`Term`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/direction.ts#L30) · type
- [`directional(terms, x, y)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/direction.ts#L31) · function
- [`coefficients(terms)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/direction.ts#L73) · function

## fields/disk-curvature.ts

- [`diskCurvature(source, strength?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/disk-curvature.ts#L5) · function

## fields/dynamics.ts

- [`Evolution`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/dynamics.ts#L5) · type
- [`metricStep(t, marks, state, controls)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/dynamics.ts#L15) · function
- [`sharedStep(arrivals, marks, state, controls, weights)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/dynamics.ts#L65) · function

## fields/eversion.ts

- [`eversionStage(time)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/eversion.ts#L13) · function
- [`Point`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/eversion.ts#L40) · type
- [`eversionPoint(stage, longitude, latitude)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/eversion.ts#L45) · function
- [`eversionProbe(stage, lon, lat, a?, b?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/eversion.ts#L77) · function
- [`isTopology(s)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/eversion.ts#L116) · function
- [`topologyPlan(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/eversion.ts#L117) · function
- [`topology(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/eversion.ts#L146) · function

## fields/exterior.ts

- [`exterior(op, vars, a, b?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/exterior.ts#L22) · function

## fields/feedback.ts

- [`tau`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/feedback.ts#L1) · value
- [`delta(t, x, y, b)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/feedback.ts#L2) · function
- [`step({ t, x, y }, b?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/feedback.ts#L4) · function
- [`arc(a, b)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/feedback.ts#L11) · function
- [`fiber(t, word, b?, N?, sweeps?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/feedback.ts#L15) · function
- [`slice(t, b, depth)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/feedback.ts#L43) · function
- [`compare(a, b, k, base)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/feedback.ts#L49) · function
- [`State`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/feedback.ts#L57) · type
- [`inspectStep(state, b?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/feedback.ts#L59) · function
- [`sampledLift(template, { t, x, y }, b)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/feedback.ts#L77) · function

## fields/flow.ts

- [`Profile`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/flow.ts#L3) · type
- [`flow(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/flow.ts#L10) · function
- [`surgery(f)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/flow.ts#L104) · function
- [`capRadius(b, k, angle)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/flow.ts#L117) · function

## fields/geodesic-atlas.ts

- [`wrapAngle(a)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/geodesic-atlas.ts#L6) · function
- [`AtlasPlan`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/geodesic-atlas.ts#L7) · type
- [`isGeodesicAtlas(s)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/geodesic-atlas.ts#L17) · function
- [`atlasSource(p)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/geodesic-atlas.ts#L18) · function
- [`atlasPlan(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/geodesic-atlas.ts#L30) · function
- [`chartDistance(surface, [x, y], [u, v])`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/geodesic-atlas.ts#L91) · function
- [`geodesicAtlas(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/geodesic-atlas.ts#L142) · function

## fields/geometry.ts

- [`Result`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/geometry.ts#L23) · type
- [`geometry(source, probe?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/geometry.ts#L43) · function

## fields/gluing.ts

- [`isGluing(s)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/gluing.ts#L9) · function
- [`reduceField(s)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/gluing.ts#L13) · function
- [`gluingPlan(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/gluing.ts#L35) · function
- [`gluingSource(p)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/gluing.ts#L76) · function
- [`gluingProbe(p, point)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/gluing.ts#L92) · function
- [`glueFields(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/gluing.ts#L120) · function
- [`resolvedField(run, point)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/gluing.ts#L190) · function

## fields/holonomy.ts

- [`product2([a, b, c, d], [e, f, g, h])`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/holonomy.ts#L5) · function
- [`parallelPath(field, length, steps)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/holonomy.ts#L20) · function
- [`integratePath(field, segments, steps, curve)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/holonomy.ts#L36) · function
- [`loopTransport(field, period, sign, steps, laps?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/holonomy.ts#L103) · function

## fields/inspector.ts

- [`isInspection(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/inspector.ts#L2) · function
- [`inspectionPlan(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/inspector.ts#L10) · function
- [`inspectionSource(p)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/inspector.ts#L63) · function
- [`inspectField(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/inspector.ts#L75) · function

## fields/intersections.ts

- [`Crossing`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/intersections.ts#L4) · type
- [`intersections(time, steps?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/intersections.ts#L11) · function

## fields/jets.ts

- [`Jet`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/jets.ts#L2) · type
- [`jet(formula, vars, point)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/jets.ts#L3) · function

## fields/live.ts

- [`LiveKind`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/live.ts#L7) · type
- [`labs`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/live.ts#L61) · value
- [`liveExamples`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/live.ts#L146) · value

## fields/local.ts

- [`isLocal(s)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/local.ts#L5) · function
- [`localPlan(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/local.ts#L12) · function
- [`patch(center, u, v, r, at)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/local.ts#L42) · function
- [`surfacePatch(time, lon, lat, r)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/local.ts#L89) · function
- [`fieldPatch(formula, x, y, r)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/local.ts#L105) · function
- [`localStudy(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/local.ts#L116) · function

## fields/manifold.ts

- [`manifold(frame, formulas, point)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/manifold.ts#L5) · function
- [`metricJets(field, point)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/manifold.ts#L8) · function
- [`modelAt(field, point?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/manifold.ts#L17) · function
- [`MetricField`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/manifold.ts#L98) · type
- [`geodesic(field, velocity, vector, duration, steps?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/manifold.ts#L172) · function
- [`parallelLoop(field, vector, radius, steps?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/manifold.ts#L181) · function

## fields/measure.ts

- [`determinant(entries, n)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/measure.ts#L5) · function
- [`gram(g, vectors)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/measure.ts#L17) · function

## fields/metric-chart.ts

- [`isMetricChart(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/metric-chart.ts#L13) · function
- [`metricGeometry(source, point?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/metric-chart.ts#L43) · function

## fields/neighborhood.ts

- [`isNeighborhood(s)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/neighborhood.ts#L5) · function
- [`neighborhoodPlan(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/neighborhood.ts#L6) · function
- [`neighborhoodSource(p)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/neighborhood.ts#L61) · function
- [`sphereFrame([x, y])`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/neighborhood.ts#L87) · function
- [`exponential(p, [x, y])`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/neighborhood.ts#L146) · function
- [`logarithm(p, target)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/neighborhood.ts#L158) · function
- [`predict(coefficients, r, order)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/neighborhood.ts#L208) · function
- [`normalMetric(angle, r, j)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/neighborhood.ts#L212) · function
- [`neighborhood(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/neighborhood.ts#L218) · function

## fields/normal-jets.ts

- [`normalJets(field)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/normal-jets.ts#L6) · function
- [`jacobiSeries(curvature)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/normal-jets.ts#L83) · function

## fields/paths.ts

- [`UV`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/paths.ts#L3) · type
- [`cubic(points, i, t)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/paths.ts#L4) · function
- [`along(field, points, steps)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/paths.ts#L15) · function
- [`loopReading(run)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/paths.ts#L37) · function
- [`gaussian(field)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/paths.ts#L67) · function

## fields/polynomial.ts

- [`Poly`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/polynomial.ts#L8) · type
- [`plus(a, b)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/polynomial.ts#L50) · function
- [`minus(a, b)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/polynomial.ts#L53) · function
- [`isZero(p)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/polynomial.ts#L56) · function
- [`partial(p, axis)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/polynomial.ts#L60) · function
- [`parsePoly(text, vars)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/polynomial.ts#L71) · function
- [`parseMetricPoly(text, vars)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/polynomial.ts#L75) · function
- [`formatPoly(p, vars)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/polynomial.ts#L157) · function
- [`at(p, point)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/polynomial.ts#L178) · function
- [`exactAt(p, point)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/polynomial.ts#L191) · function
- [`multiplyPoly(a, b)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/polynomial.ts#L203) · function
- [`fractionText(a, b, vars)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/polynomial.ts#L217) · function

## fields/ports.ts

- [`GeometryPort`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/ports.ts#L6) · type
- [`requirePort(name, expected, actual)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/ports.ts#L18) · function
- [`geometryIR(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/ports.ts#L74) · function
- [`readGeometryIR(value)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/ports.ts#L111) · function
- [`linkDisks(provider, receiver)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/ports.ts#L119) · function
- [`sampleSection(source, point)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/ports.ts#L127) · function

## fields/radial.ts

- [`radialAlgebra(formula, formal?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/radial.ts#L49) · function

## fields/relief.ts

- [`Pin`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/relief.ts#L3) · type
- [`travel`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/relief.ts#L11) · value
- [`launchX`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/relief.ts#L12) · value
- [`relief(pins)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/relief.ts#L14) · function

## fields/routed.ts

- [`sheetAt(site, signature, unit, entries)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/routed.ts#L12) · function
- [`carry(t, site, Q)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/routed.ts#L31) · function
- [`seamAt(t, site, Q)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/routed.ts#L52) · function
- [`sheetOperation(op, values)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/routed.ts#L64) · function

## fields/sculpt.ts

- [`basis(x)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/sculpt.ts#L6) · function
- [`validateShape(h)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/sculpt.ts#L24) · function
- [`surfaceSample(h, point)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/sculpt.ts#L28) · function
- [`evaluateShape(h, u, v)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/sculpt.ts#L33) · function
- [`graphJets(heights, point)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/sculpt.ts#L75) · function

## fields/slots.ts

- [`Frame`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/slots.ts#L2) · type
- [`Slot`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/slots.ts#L3) · type
- [`Tensor`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/slots.ts#L4) · type
- [`slotName(s)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/slots.ts#L5) · function
- [`sameFrame(a, b)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/slots.ts#L8) · function
- [`tensor(slots, data, unit?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/slots.ts#L15) · function
- [`compatible(a, b)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/slots.ts#L22) · function
- [`inverseMatrix(data, n)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/slots.ts#L32) · function
- [`inverseMetric(g)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/slots.ts#L59) · function
- [`changeIndex(t, g, index, raise)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/slots.ts#L75) · function
- [`contract(t, left, right)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/slots.ts#L98) · function
- [`lineProjection(x, u, g)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/slots.ts#L120) · function

## fields/spacetime.ts

- [`isSpacetime(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/spacetime.ts#L3) · function
- [`spacetimePlan(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/spacetime.ts#L11) · function
- [`metricAt(formula, mass, r)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/spacetime.ts#L43) · function
- [`radialCone(f, ingoing)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/spacetime.ts#L56) · function
- [`spacetime(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/spacetime.ts#L70) · function

## fields/square.ts

- [`square(point)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/square.ts#L1) · function

## fields/stokes.ts

- [`Point`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/stokes.ts#L2) · type
- [`Patch`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/stokes.ts#L3) · type
- [`patch(body)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/stokes.ts#L13) · function
- [`lift([x, y], b)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/stokes.ts#L29) · function
- [`pulled(alpha, beta, bend, p)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/stokes.ts#L32) · function
- [`integrate(alpha, beta, { vertices, bend, steps: n })`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/stokes.ts#L42) · function

## fields/surface.ts

- [`surfaceSpec(body)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/surface.ts#L4) · function
- [`immersion(spec, u, v)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/surface.ts#L21) · function
- [`surfaceProbe(spec, vars, alpha, beta)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/surface.ts#L26) · function
- [`SurfaceSample`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/surface.ts#L59) · type
- [`integrateSurface(spec, probe)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/surface.ts#L60) · function

## fields/taylor.ts

- [`series(order, axes)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/taylor.ts#L5) · function
- [`compileComponent(text, vars)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/taylor.ts#L66) · function

## fields/tides.ts

- [`tidalHistory(field, velocity, duration, steps?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/tides.ts#L54) · function
- [`frozenCloud(ric, direction, duration)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/tides.ts#L135) · function

## fields/views.ts

- [`ViewShape`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/views.ts#L4) · type
- [`viewPlan(shape, count)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/views.ts#L11) · function
- [`tensorViews(t)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/views.ts#L46) · function
- [`readTensorViews(t, raw)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/views.ts#L70) · function
- [`componentPlane(shape, data, prefix)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/views.ts#L76) · function

## fields/wires.ts

- [`WireOp`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/wires.ts#L4) · type
- [`WireStep`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/wires.ts#L5) · type
- [`WireProgram`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/wires.ts#L6) · type
- [`wireOperations()`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/wires.ts#L32) · function
- [`isWireOp(key)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/wires.ts#L51) · function
- [`wirePlan(from, to)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/wires.ts#L52) · function
- [`wireValues(op, a, b)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/wires.ts#L75) · function
- [`runWires(p)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/wires.ts#L92) · function

## fields/world.ts

- [`WorldTensor`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/world.ts#L2) · type
- [`worldSample(t, input)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/world.ts#L13) · function
- [`WorldInputs`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/world.ts#L45) · type
- [`worldResults(batch)`](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/world.ts#L50) · function

## geometric-observer.ts

- [`SeamExperiment`](https://github.com/nemonesciat/TensorScript/blob/main/src/geometric-observer.ts#L3) · type
- [`geometricObserver(input)`](https://github.com/nemonesciat/TensorScript/blob/main/src/geometric-observer.ts#L9) · function

## gluing-examples.ts

- [`gluingExamples`](https://github.com/nemonesciat/TensorScript/blob/main/src/gluing-examples.ts#L1) · value

## instrument.ts

- [`Target`](https://github.com/nemonesciat/TensorScript/blob/main/src/instrument.ts#L4) · type
- [`Gate`](https://github.com/nemonesciat/TensorScript/blob/main/src/instrument.ts#L5) · type
- [`Instrument`](https://github.com/nemonesciat/TensorScript/blob/main/src/instrument.ts#L6) · type
- [`symmetryGates()`](https://github.com/nemonesciat/TensorScript/blob/main/src/instrument.ts#L7) · function
- [`compareInstruments(input)`](https://github.com/nemonesciat/TensorScript/blob/main/src/instrument.ts#L24) · function

## ir.ts

- [`tensorIR(p)`](https://github.com/nemonesciat/TensorScript/blob/main/src/ir.ts#L42) · function
- [`mathIR(source, mode?, clock?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/ir.ts#L60) · function
- [`readIR(raw)`](https://github.com/nemonesciat/TensorScript/blob/main/src/ir.ts#L148) · function

## language/abstract.ts

- [`Factor`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/abstract.ts#L5) · type
- [`Rule`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/abstract.ts#L6) · type
- [`isAbstract(s)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/abstract.ts#L8) · function
- [`parseAbstract(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/abstract.ts#L10) · function

## language/catalog.ts

- [`Entry`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/catalog.ts#L3) · type
- [`library`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/catalog.ts#L14) · value

## language/connection.ts

- [`expandConnection(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/connection.ts#L15) · function

## language/domains.ts

- [`domains`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/domains.ts#L3) · value

## language/expressions.ts

- [`lowerExpression(expr, name, expected, context)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/expressions.ts#L56) · function

## language/functions.ts

- [`Scope`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/functions.ts#L5) · type
- [`Binding`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/functions.ts#L6) · type
- [`Template`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/functions.ts#L7) · type
- [`header(text, line, spaces)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/functions.ts#L18) · function
- [`parameters(params, line, spaces)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/functions.ts#L41) · function
- [`instantiate(fn, args, dest, name, line, expected?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/functions.ts#L58) · function

## language/generics.ts

- [`formals(raw, spaces, line)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/generics.ts#L18) · function
- [`mentions(slots, params)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/generics.ts#L34) · function
- [`substitute(slots, bindings)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/generics.ts#L39) · function
- [`explicit(fn, raw, spaces, line)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/generics.ts#L48) · function
- [`matchInputs(fn, args, bindings, line)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/generics.ts#L62) · function
- [`specialize(fn, args, bindings, spaces, line)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/generics.ts#L99) · function
- [`generate(kind, space, spaces, line)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/generics.ts#L147) · function

## language/imports.ts

- [`parameters(entry)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/imports.ts#L4) · function
- [`definition(entry, slots?, name?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/imports.ts#L8) · function
- [`exampleFor(entry)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/imports.ts#L14) · function
- [`resolveImport(text, spaces, line)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/imports.ts#L24) · function

## language/indices.ts

- [`indexed(text, line, lookup)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/indices.ts#L4) · function

## language/linear.ts

- [`assumeInvertible(key, nodes, spaces, line)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/linear.ts#L46) · function
- [`linearBinding(name, op, args, argument, expected, nodes, spaces, domain, line)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/linear.ts#L59) · function

## language/local.ts

- [`local(x, p, line)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/local.ts#L3) · function

## language/minors.ts

- [`isMinor(op)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/minors.ts#L3) · function
- [`minors(node, data, [m, n], one, neg, mul, add)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/minors.ts#L9) · function
- [`leanMinors(p, node, data, charge)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/minors.ts#L55) · function

## language/parser.ts

- [`compile(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/parser.ts#L21) · function

## language/products.ts

- [`Products`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/products.ts#L8) · value

## language/runtime.ts

- [`factors(index, cols, inner)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/runtime.ts#L9) · function
- [`executeValidated(p)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/runtime.ts#L23) · function

## language/scalars.ts

- [`scalarDomain(p)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/scalars.ts#L3) · function
- [`Exact`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/scalars.ts#L20) · type
- [`numerator(x)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/scalars.ts#L21) · function
- [`exact(text)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/scalars.ts#L43) · function
- [`rationalLiteral(text, line)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/scalars.ts#L47) · function
- [`plus(x, y)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/scalars.ts#L53) · function
- [`times(x, y)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/scalars.ts#L59) · function
- [`divide(x, y, line)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/scalars.ts#L63) · function
- [`oversized(x)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/scalars.ts#L68) · function

## language/syntax.ts

- [`legacyOps`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/syntax.ts#L2) · value
- [`operations`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/syntax.ts#L3) · value
- [`checkName(name, line)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/syntax.ts#L24) · function
- [`annotation(text, line, spaces)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/syntax.ts#L32) · function

## language/types.ts

- [`Space`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/types.ts#L3) · type
- [`Slots`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/types.ts#L4) · type
- [`Kind`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/types.ts#L5) · type
- [`Op`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/types.ts#L6) · type
- [`Wire`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/types.ts#L32) · type
- [`Node`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/types.ts#L33) · type
- [`Check`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/types.ts#L49) · type
- [`Program`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/types.ts#L56) · type
- [`Result`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/types.ts#L62) · type
- [`fail(line, reason)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/types.ts#L63) · function
- [`literal(op)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/types.ts#L66) · function
- [`axesOf(s)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/types.ts#L72) · function
- [`ordered(axes)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/types.ts#L75) · function
- [`sizesOf(p, n)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/types.ts#L85) · function
- [`kindOf({ upper, lower, axes })`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/types.ts#L92) · function
- [`typeName({ upper, lower, axes })`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/types.ts#L96) · function
- [`slotsOf(node)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/types.ts#L100) · function
- [`shape(spaces, slots)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/types.ts#L103) · function
- [`dimensions(p, node)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/types.ts#L117) · function
- [`describe(p, node)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/types.ts#L120) · function
- [`same(a, b, line, operation)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/types.ts#L133) · function
- [`infer(op, inputs, line)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/types.ts#L142) · function

## language/wire.ts

- [`plan(text, line, spaces, lookup)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/wire.ts#L5) · function
- [`checkWork(sizes, inputs, line)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/wire.ts#L76) · function
- [`coordinates(sizes, offset)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/wire.ts#L80) · function
- [`offsets(w, index)`](https://github.com/nemonesciat/TensorScript/blob/main/src/language/wire.ts#L89) · function

## lean-components.ts

- [`emitComponents(p)`](https://github.com/nemonesciat/TensorScript/blob/main/src/lean-components.ts#L16) · function

## lean-named.ts

- [`emitNamed(p)`](https://github.com/nemonesciat/TensorScript/blob/main/src/lean-named.ts#L74) · function

## lean.ts

- [`emitLean(program)`](https://github.com/nemonesciat/TensorScript/blob/main/src/lean.ts#L42) · function

## lemmaPlanning.ts

- [`Matrix`](https://github.com/nemonesciat/TensorScript/blob/main/src/lemmaPlanning.ts#L4) · type
- [`Hint`](https://github.com/nemonesciat/TensorScript/blob/main/src/lemmaPlanning.ts#L5) · type
- [`matrix(w)`](https://github.com/nemonesciat/TensorScript/blob/main/src/lemmaPlanning.ts#L7) · function
- [`move(i, M, back?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/lemmaPlanning.ts#L27) · function
- [`replay(x, words, goal)`](https://github.com/nemonesciat/TensorScript/blob/main/src/lemmaPlanning.ts#L34) · function
- [`verifyLemma(w)`](https://github.com/nemonesciat/TensorScript/blob/main/src/lemmaPlanning.ts#L48) · function
- [`prove(start, goal, cap, lemma?, both?, hint?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/lemmaPlanning.ts#L60) · function
- [`mine(proofs)`](https://github.com/nemonesciat/TensorScript/blob/main/src/lemmaPlanning.ts#L114) · function
- [`guidance(K, anchors, mode)`](https://github.com/nemonesciat/TensorScript/blob/main/src/lemmaPlanning.ts#L135) · function

## linear.ts

- [`linearReport(source, name, rhs?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/linear.ts#L6) · function

## live.ts

- [`live(source, t)`](https://github.com/nemonesciat/TensorScript/blob/main/src/live.ts#L33) · function

## local-patch.ts

- [`localPatch(input)`](https://github.com/nemonesciat/TensorScript/blob/main/src/local-patch.ts#L144) · function

## metric-examples.ts

- [`metricExamples`](https://github.com/nemonesciat/TensorScript/blob/main/src/metric-examples.ts#L1) · value

## module-input.ts

- [`integerInput(source, name, target?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/module-input.ts#L2) · function

## neighborhood-examples.ts

- [`neighborhoodExamples`](https://github.com/nemonesciat/TensorScript/blob/main/src/neighborhood-examples.ts#L1) · value

## notebook.ts

- [`Trial`](https://github.com/nemonesciat/TensorScript/blob/main/src/notebook.ts#L5) · type
- [`Notebook`](https://github.com/nemonesciat/TensorScript/blob/main/src/notebook.ts#L6) · type
- [`newNotebook()`](https://github.com/nemonesciat/TensorScript/blob/main/src/notebook.ts#L12) · function
- [`readNotebook(input)`](https://github.com/nemonesciat/TensorScript/blob/main/src/notebook.ts#L45) · function
- [`compareMetrics(input)`](https://github.com/nemonesciat/TensorScript/blob/main/src/notebook.ts#L68) · function
- [`MetricRun`](https://github.com/nemonesciat/TensorScript/blob/main/src/notebook.ts#L102) · type
- [`metricCsv(runs)`](https://github.com/nemonesciat/TensorScript/blob/main/src/notebook.ts#L103) · function

## observation.ts

- [`TensorObservation`](https://github.com/nemonesciat/TensorScript/blob/main/src/observation.ts#L2) · type
- [`dyadic(x)`](https://github.com/nemonesciat/TensorScript/blob/main/src/observation.ts#L10) · function
- [`fraction(n, d)`](https://github.com/nemonesciat/TensorScript/blob/main/src/observation.ts#L24) · function
- [`observeTensor(input)`](https://github.com/nemonesciat/TensorScript/blob/main/src/observation.ts#L31) · function
- [`observationLean(input)`](https://github.com/nemonesciat/TensorScript/blob/main/src/observation.ts#L110) · function

## proofs/additive-laws.ts

- [`DimensionClaim`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/additive-laws.ts#L3) · type
- [`additiveLaw(source, p, premises, dimensions)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/additive-laws.ts#L10) · function
- [`additiveLean(p, premises, dimensions)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/additive-laws.ts#L87) · function

## proofs/bianchi.ts

- [`bianchiProof(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/bianchi.ts#L5) · function
- [`bianchiLean(source, core, order?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/bianchi.ts#L101) · function

## proofs/bounds.ts

- [`ProofMap`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/bounds.ts#L6) · type
- [`parseMap(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/bounds.ts#L8) · function
- [`analyze(source, disabled?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/bounds.ts#L55) · function
- [`conditionalLean(source, disabled?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/bounds.ts#L87) · function

## proofs/canvas-examples.ts

- [`proofExamples`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/canvas-examples.ts#L1) · value

## proofs/canvas.ts

- [`Step`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/canvas.ts#L2) · type
- [`Link`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/canvas.ts#L3) · type
- [`Canvas`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/canvas.ts#L4) · type
- [`readCanvas(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/canvas.ts#L75) · function
- [`printCanvas(g)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/canvas.ts#L102) · function
- [`traceCanvas(g, focus?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/canvas.ts#L131) · function
- [`connectCanvas(g, to, slot, from?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/canvas.ts#L176) · function
- [`canvasLean(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/canvas.ts#L183) · function

## proofs/conformance.ts

- [`polynomialProgram(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/conformance.ts#L7) · function
- [`conform(source, sample)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/conformance.ts#L19) · function

## proofs/diagram-proof.ts

- [`Identity`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/diagram-proof.ts#L4) · type
- [`Session`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/diagram-proof.ts#L5) · type
- [`Tile`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/diagram-proof.ts#L11) · type
- [`begin(identity)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/diagram-proof.ts#L71) · function
- [`replay(s)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/diagram-proof.ts#L87) · function
- [`exportProof(s, core)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/diagram-proof.ts#L133) · function

## proofs/examples.ts

- [`maps`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/examples.ts#L1) · value

## proofs/finite.ts

- [`finiteEvidence(text)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/finite.ts#L13) · function
- [`replayFiniteEvidence(source, report)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/finite.ts#L77) · function

## proofs/lean-input.ts

- [`leanInput(text)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/lean-input.ts#L3) · function

## proofs/linear-certificate.ts

- [`linearCertificate(source, name, rhs?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/linear-certificate.ts#L224) · function
- [`replayLinear(source, certificate)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/linear-certificate.ts#L230) · function
- [`linearLean(source, certificate)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/linear-certificate.ts#L234) · function
- [`rankLeanInstance(source, certificate)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/linear-certificate.ts#L240) · function

## proofs/map-laws.ts

- [`mapLaw(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/map-laws.ts#L103) · function
- [`replayMapLaw(source, certificate)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/map-laws.ts#L136) · function
- [`specializeLaw(source, sample)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/map-laws.ts#L182) · function
- [`mapLawLean(source, certificate?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/map-laws.ts#L271) · function

## proofs/path-replay.ts

- [`PathProblem`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/path-replay.ts#L2) · type
- [`problem(input)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/path-replay.ts#L3) · function
- [`replayPath(input, expected?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/path-replay.ts#L59) · function

## proofs/path-search.ts

- [`searchPath(input)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/path-search.ts#L3) · function

## proofs/perturbations.ts

- [`design(masks)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/perturbations.ts#L13) · function
- [`perturbations()`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/perturbations.ts#L38) · function

## proofs/polynomial-lean.ts

- [`polynomialLean(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/polynomial-lean.ts#L9) · function

## proofs/surgery.ts

- [`surgeryTrace(run)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/surgery.ts#L20) · function
- [`surgeryLean(run)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/surgery.ts#L77) · function

## proofs/theorem-lean.ts

- [`prelude`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/theorem-lean.ts#L1) · value

## proofs/theorems.ts

- [`theoremProgram(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/theorems.ts#L207) · function
- [`checkEquations(source, theory)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/theorems.ts#L213) · function

## proofs/theories.ts

- [`theoryProgram(text, selected?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/theories.ts#L43) · function
- [`theoryImpact(text, premise)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/theories.ts#L125) · function
- [`theoryDependencies(text, target)`](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/theories.ts#L140) · function

## reconstruct.ts

- [`quantities`](https://github.com/nemonesciat/TensorScript/blob/main/src/reconstruct.ts#L3) · value
- [`Experiment`](https://github.com/nemonesciat/TensorScript/blob/main/src/reconstruct.ts#L4) · type
- [`observationFamily(input)`](https://github.com/nemonesciat/TensorScript/blob/main/src/reconstruct.ts#L25) · function
- [`reconstruct(input)`](https://github.com/nemonesciat/TensorScript/blob/main/src/reconstruct.ts#L81) · function

## recurrent.ts

- [`advance(source, links)`](https://github.com/nemonesciat/TensorScript/blob/main/src/recurrent.ts#L5) · function
- [`replay(source, links, ticks)`](https://github.com/nemonesciat/TensorScript/blob/main/src/recurrent.ts#L38) · function

## recursiveVocabulary.ts

- [`Rule`](https://github.com/nemonesciat/TensorScript/blob/main/src/recursiveVocabulary.ts#L3) · type
- [`expand(bank)`](https://github.com/nemonesciat/TensorScript/blob/main/src/recursiveVocabulary.ts#L9) · function
- [`parse(w, bank)`](https://github.com/nemonesciat/TensorScript/blob/main/src/recursiveVocabulary.ts#L22) · function
- [`scores(rows)`](https://github.com/nemonesciat/TensorScript/blob/main/src/recursiveVocabulary.ts#L40) · function
- [`GainContext`](https://github.com/nemonesciat/TensorScript/blob/main/src/recursiveVocabulary.ts#L57) · type
- [`invent(history, flat?, measure?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/recursiveVocabulary.ts#L64) · function
- [`definitions(bank)`](https://github.com/nemonesciat/TensorScript/blob/main/src/recursiveVocabulary.ts#L101) · function
- [`reference(w)`](https://github.com/nemonesciat/TensorScript/blob/main/src/recursiveVocabulary.ts#L109) · function
- [`emit(w, bank)`](https://github.com/nemonesciat/TensorScript/blob/main/src/recursiveVocabulary.ts#L125) · function

## relationDiscovery.ts

- [`orders(s)`](https://github.com/nemonesciat/TensorScript/blob/main/src/relationDiscovery.ts#L8) · function
- [`reduce(rows, width)`](https://github.com/nemonesciat/TensorScript/blob/main/src/relationDiscovery.ts#L12) · function
- [`deletions(s)`](https://github.com/nemonesciat/TensorScript/blob/main/src/relationDiscovery.ts#L47) · function
- [`Term`](https://github.com/nemonesciat/TensorScript/blob/main/src/relationDiscovery.ts#L53) · type
- [`discoverRelations(s)`](https://github.com/nemonesciat/TensorScript/blob/main/src/relationDiscovery.ts#L67) · function
- [`replay(t, sign, inputs)`](https://github.com/nemonesciat/TensorScript/blob/main/src/relationDiscovery.ts#L107) · function

## rewrite.ts

- [`Law`](https://github.com/nemonesciat/TensorScript/blob/main/src/rewrite.ts#L3) · type
- [`table(s)`](https://github.com/nemonesciat/TensorScript/blob/main/src/rewrite.ts#L43) · function
- [`prove({ source, target })`](https://github.com/nemonesciat/TensorScript/blob/main/src/rewrite.ts#L47) · function
- [`specialize(law, x, y)`](https://github.com/nemonesciat/TensorScript/blob/main/src/rewrite.ts#L62) · function
- [`Library`](https://github.com/nemonesciat/TensorScript/blob/main/src/rewrite.ts#L74) · value
- [`grammar`](https://github.com/nemonesciat/TensorScript/blob/main/src/rewrite.ts#L103) · value
- [`search(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/rewrite.ts#L106) · function

## section-examples.ts

- [`sectionExamples`](https://github.com/nemonesciat/TensorScript/blob/main/src/section-examples.ts#L1) · value

## sections.ts

- [`SectionSpace`](https://github.com/nemonesciat/TensorScript/blob/main/src/sections.ts#L4) · type
- [`Seam`](https://github.com/nemonesciat/TensorScript/blob/main/src/sections.ts#L5) · type
- [`SectionSystem`](https://github.com/nemonesciat/TensorScript/blob/main/src/sections.ts#L13) · type
- [`sectionSource(g)`](https://github.com/nemonesciat/TensorScript/blob/main/src/sections.ts#L22) · function
- [`readSections(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/sections.ts#L42) · function
- [`sections(source)`](https://github.com/nemonesciat/TensorScript/blob/main/src/sections.ts#L130) · function

## seed.ts

- [`compileSeed(input)`](https://github.com/nemonesciat/TensorScript/blob/main/src/seed.ts#L112) · function

## spacetime-examples.ts

- [`spacetimeExamples`](https://github.com/nemonesciat/TensorScript/blob/main/src/spacetime-examples.ts#L1) · value

## spectral-inquiry.ts

- [`SpectralInput`](https://github.com/nemonesciat/TensorScript/blob/main/src/spectral-inquiry.ts#L2) · type
- [`permutationSpectrum(c)`](https://github.com/nemonesciat/TensorScript/blob/main/src/spectral-inquiry.ts#L32) · function
- [`tensorCycles(left, right)`](https://github.com/nemonesciat/TensorScript/blob/main/src/spectral-inquiry.ts#L62) · function
- [`spectralInquiry(input)`](https://github.com/nemonesciat/TensorScript/blob/main/src/spectral-inquiry.ts#L86) · function

## sweep.ts

- [`sweep(source, space, target)`](https://github.com/nemonesciat/TensorScript/blob/main/src/sweep.ts#L5) · function

## symbolic.ts

- [`Term`](https://github.com/nemonesciat/TensorScript/blob/main/src/symbolic.ts#L4) · type
- [`Derivation`](https://github.com/nemonesciat/TensorScript/blob/main/src/symbolic.ts#L5) · type
- [`symbolic(p)`](https://github.com/nemonesciat/TensorScript/blob/main/src/symbolic.ts#L15) · function
- [`derive(input)`](https://github.com/nemonesciat/TensorScript/blob/main/src/symbolic.ts#L36) · function
- [`normalText(d)`](https://github.com/nemonesciat/TensorScript/blob/main/src/symbolic.ts#L96) · function

## tensor-price.ts

- [`tensorPrice(input)`](https://github.com/nemonesciat/TensorScript/blob/main/src/tensor-price.ts#L10) · function

## vocabulary.ts

- [`Pair`](https://github.com/nemonesciat/TensorScript/blob/main/src/vocabulary.ts#L2) · type
- [`applyWord(w, t)`](https://github.com/nemonesciat/TensorScript/blob/main/src/vocabulary.ts#L14) · function
- [`signature(w)`](https://github.com/nemonesciat/TensorScript/blob/main/src/vocabulary.ts#L22) · function
- [`synthesize()`](https://github.com/nemonesciat/TensorScript/blob/main/src/vocabulary.ts#L25) · function
- [`solve(bank, p)`](https://github.com/nemonesciat/TensorScript/blob/main/src/vocabulary.ts#L43) · function
- [`evolve(pairs, pool?, greedy?)`](https://github.com/nemonesciat/TensorScript/blob/main/src/vocabulary.ts#L55) · function
- [`certificate(w, p)`](https://github.com/nemonesciat/TensorScript/blob/main/src/vocabulary.ts#L88) · function

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
