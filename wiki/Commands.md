# Command line

Use Node 24 in a TensorScript checkout. Run npm ci first. Prefix each example below with node src/cli.mjs or npm run tsr --. The command selects the evaluator for geometry and bounds. A leading chart declaration selects the polynomial evaluator for run and check.

## In this chapter

[proof-path](#proof-path) · [diagram](#diagram) · [map-law](#map-law) · [replay-law](#replay-law) · [map-law-lean](#map-law-lean) · [linear-certificate](#linear-certificate) · [replay-linear](#replay-linear) · [rank-lean](#rank-lean) · [linear-lean](#linear-lean) · [linear](#linear) · [conform](#conform) · [polynomial-lean](#polynomial-lean) · [evidence](#evidence) · [replay-evidence](#replay-evidence) · [proof-replay](#proof-replay) · [run](#run) · [check](#check) · [debug](#debug) · [ir](#ir) · [metric](#metric) · [wires](#wires) · [world](#world) · [disk-curvature](#disk-curvature) · [views](#views) · [ports](#ports) · [link-disks](#link-disks) · [glue-fields](#glue-fields) · [geodesic-atlas](#geodesic-atlas) · [neighborhood](#neighborhood) · [covariant-taylor](#covariant-taylor) · [inspect](#inspect) · [local](#local) · [topology](#topology) · [spacetime](#spacetime) · [theorem](#theorem) · [theorem-lean](#theorem-lean) · [observe-tensor](#observe-tensor) · [observe-lean](#observe-lean) · [descent](#descent) · [covers](#covers) · [covers-lean](#covers-lean) · [sections](#sections) · [sections-lean](#sections-lean) · [module](#module) · [module-lean](#module-lean) · [integral-cohomology](#integral-cohomology) · [cohomology](#cohomology) · [cohomology-lean](#cohomology-lean) · [qed](#qed) · [theory](#theory) · [theory-deps](#theory-deps) · [theory-impact](#theory-impact) · [theory-lean](#theory-lean) · [diagram-proof](#diagram-proof) · [bianchi](#bianchi) · [bianchi-lean](#bianchi-lean) · [abstract-lean](#abstract-lean) · [abstract](#abstract) · [algebra](#algebra) · [derive](#derive) · [json](#json) · [source](#source) · [library](#library) · [proof](#proof) · [proof-lean](#proof-lean) · [discover](#discover) · [compare](#compare) · [live](#live) · [flow-proof](#flow-proof) · [flow-lean](#flow-lean) · [flow](#flow) · [import-lean](#import-lean) · [geometry](#geometry) · [sample](#sample) · [sweep](#sweep) · [workbench](#workbench) · [lean](#lean) · [bounds](#bounds) · [bounds-lean](#bounds-lean) · [reconstruct](#reconstruct) · [instrument](#instrument) · [geometric-observer](#geometric-observer) · [local-patch](#local-patch) · [spectral-inquiry](#spectral-inquiry) · [chain-placement](#chain-placement) · [tensor-price](#tensor-price) · [tensor-cycles](#tensor-cycles) · [seed](#seed)

## proof-path

`proof-path examples/commuting.json`

Find an adjacent-swap certificate of least height and then least area for two commuting matrix actions. See [Proof paths](Proof-Paths.md).

## diagram

`diagram left.tsr right.tsr`

Compare typed contraction diagrams or omit the second file to inspect the wiring. See [Diagram translator](Diagram-Translator.md).

## map-law

`map-law frames.law inputs.tsr`

Check dimension-independent paths, signed sums and rank–nullity. Omit the sample to save a replayable trace. See [Linear certificates](Linear-Certificates.md).

## replay-law

`replay-law frames.law trace.json`

Check each recorded adjacent cancellation against a declared left inverse.

## map-law-lean

`map-law-lean frames.law trace.json`

Export Lean proofs. Additive and dimension laws use Mathlib. The trace is optional.

## linear-certificate

`linear-certificate system.tsr A b`

Produce a source-bound rank, basis and optional solution certificate.

## replay-linear

`replay-linear system.tsr system.json`

Check exact witnesses without repeating row reduction.

## rank-lean

`rank-lean sample.tsr matrix.json`

Validate a linear certificate, then emit a Mathlib proof of both dimensions for its matrix. See [Rank–nullity](Rank-Nullity.md).

## linear-lean

`linear-lean system.tsr system.json`

Validate the certificate and export exact equations and a general characterization of the concrete kernel and optional solution set.

## linear

`linear system.tsr A b`

Compute exact rank, nullity, image, kernel and optional solution family over Rat. See [Linear algebra](Linear-Algebra.md).

## conform

`conform examples/conformance/duality.tsr examples/conformance/duality-input.tsr`

Compare typed exact specialization with each polynomial or rational component. See [Conformance](Conformance.md).

## polynomial-lean

`polynomial-lean examples/conformance/duality.tsr`

Export general exact component obligations at the declared dimensions. See [Conformance](Conformance.md).

## evidence

`evidence examples/logic.swap.tsr > report.json`

Record exact finite checks. See [Finite evidence](Finite-Evidence.md).

## replay-evidence

`replay-evidence examples/logic.swap.tsr report.json`

Recompute and compare the entire report against the supplied source.

## proof-replay

`proof-replay examples/commuting-witness.json`

Check a complete certificate independently, including the minimum for its embedded problem. See [Proof paths](Proof-Paths.md).

## run

`run examples/stokes.tsr`

Print computed fields and the numerical comparison. Exact programs produce decimal-string arrays and check results. Formal programs report symbolic requests.

## check

`check examples/pullback.tsr`

Test assertions without printing all intermediate arrays. A successful run with no assertions only establishes successful processing.

## debug

`debug examples/nested-jacobi.tsr J`

Follow an exact object through its dependency graph. Omit the last argument to list all nodes. The location includes function expansion context.

## ir

`ir examples/ricci.tsr`

Emit a replayable mathematical graph. Use .live for live networks.

## metric

`metric examples/metric-chart-1.tsr`

Derive metric compatibility, curvature and divergence exactly.

## wires

`wires examples/wires.json`

Replay typed operations over Cartesian tensors. See Studio Views.

## world

`world examples/world.json`

Evaluate independent Cartesian snapshots on a shared probe. See Studio Views.

## disk-curvature

`disk-curvature examples/geodesic-atlas-1.tsr`

Sample a new conformal metric on Atlas or Gluing disks. See Studio Views.

## views

`views examples/typed-slots.tsr`

Inspect ordered tensor slots, component planes and geometric requirements.

## ports

`ports examples/geodesic-atlas-1.tsr`

Inspect typed geometry ports and the source that defines them.

## link-disks

`link-disks examples/geodesic-atlas-1.tsr examples/glue-fields-1.tsr`

Print receiver source with the provider disk geometry.

## glue-fields

`glue-fields examples/glue-fields-1.tsr`

Compare polynomial tensor fields across all normal disk overlaps.

## geodesic-atlas

`geodesic-atlas examples/geodesic-atlas-1.tsr`

Resolve chart transitions and mixed tensor components at a common probe.

## neighborhood

`neighborhood examples/neighborhood-1.tsr`

Sample a geodesic fan, locate candidate conjugate points and compare local Jacobi expansions.

## covariant-taylor

`covariant-taylor examples/covariant-taylor-1.tsr`

Transport tensors back to the path origin and compare covariant Taylor predictions.

## inspect

`inspect examples/inspect-wave.tsr`

Compare tensor component neighborhoods with bivariate Taylor polynomials through order six.

## local

`local examples/local-crossing.tsr`

Compare a mapped patch with its differential and sample eversion crossings.

## topology

`topology examples/eversion.tsr`

Compute the immersion, differential, Gram matrix and pushed tangent dyad.

## spacetime

`spacetime examples/spacetime-1.tsr`

Derive static spherical curvature and optionally trace an equatorial geodesic.

## theorem

`theorem examples/second-bianchi.thm`

Check typed equations and report proof dependencies and costs. See [Theorem language](Theorem-Language.md).

## theorem-lean

`theorem-lean examples/second-bianchi.thm`

Emit standalone Lean for the typed equations. See [Second Bianchi](Second-Bianchi.md).

## observe-tensor

`observe-tensor examples/area.observation.json`

Replay an evaluated array and count its observation steps. See [Linked objects](Linked-Objects.md).

## observe-lean

`observe-lean examples/area.observation.json`

Export the scaled integer equalities for this observation.

## descent

`descent examples/frames.sheaf`

Extend a prescribed patch value through exact restriction maps. See [Descent](Descent.md).

## covers

`covers examples/loop.cover`

Compute oriented nerve maps and reconstruction witnesses. See [Cover refinement](Cover-Refinement.md).

## covers-lean

`covers-lean examples/loop.cover`

Check concrete frame and overlap witness equations.

## sections

`sections examples/triangle.sections`

Compute a joint section basis, restriction defects and dependence witnesses. See [Synthetic geometry](Synthetic-Geometry.md).

## sections-lean

`sections-lean examples/triangle.sections`

Export concrete frame identities for the active restriction operator.

## module

`module examples/intersection.tsr A 2 3 b`

Integral normal forms and a local target test. See [Arithmetic modules](Arithmetic-Modules.md).

## module-lean

`module-lean examples/intersection.tsr A`

Emit integer matrix witness equations for Lean.

## integral-cohomology

`integral-cohomology examples/triangle.complex 2 1`

Reinterpret integral differentials on standard lattices and compare reduction before and after cohomology.

## cohomology

`cohomology examples/triangle.complex`

Calculate rational cohomology, representatives and witnesses. See [Cohomology](Cohomology.md).

## cohomology-lean

`cohomology-lean examples/triangle.complex`

Export concrete frame and differential identities to Lean.

## qed

`qed examples/polarization.qed`

Check a QED diagram and assemble its momentum routing, topology and formal integrand. See [Feynman diagrams](Feynman.md).

## theory

`theory examples/metric.theory`

Check theory scopes and trace premises. See [Axioms](Axioms.md).

## theory-deps

`theory-deps examples/metric.theory ParallelForm.cyclic`

Trace the premises and steps of one checked proof.

## theory-impact

`theory-impact examples/metric.theory SymmetricForm.swap`

List derivations affected by withdrawing a named axiom.

## theory-lean

`theory-lean examples/metric.theory ParallelForm`

Export one scope with named hypotheses.

## diagram-proof

`diagram-proof moves.json [source or lean]`

Replay signed cancellations and export the resulting theorem. See [Diagrammatic proof laboratory](Diagram-Proof.md).

## bianchi

`bianchi examples/connection-1.tsr`

Pair twelve signed terms using field symmetry. See [First Bianchi](First-Bianchi.md).

## bianchi-lean

`bianchi-lean examples/connection-1.tsr`

Emit the standalone coordinate proof and six checked cancellations. See [First Bianchi](First-Bianchi.md).

## abstract-lean

`abstract-lean examples/connection-2.tsr`

Export the conditional integer cancellation for Lean checking.

## abstract

`abstract V`

Declare a space without fixing its dimension. Run abstract examples/bianchi-1.tsr for an exact reduction.

## algebra

`algebra examples/algebra-1.tsr`

Normalize integer component polynomials under signed swaps. Inspect every residual.

## derive

`derive examples/symbolic-jacobi.tsr`

Emit ordered terms, cancellations and residuals as JSON. A nonempty residual for a requested proof leaves the goal open.

## json

`json examples/probe.tsr`

Serialize a checked graph. Version 3 includes source. Chart JSON contains a field report and can replay a numerical Stokes comparison.

## source

`source examples/pullback.json`

Read a compatible interchange file and print source. Older exact formats canonicalize syntax. Preserve the original when comments matter.

## library

`library metric.flat`

Print an importable example with assumptions and a commented definition. Omit the identifier to list the offline library.

## proof

`proof examples/composition.proof`

Trace the selected conclusion and report missing inputs and conditional premises. See [Proof canvas](Proof-Canvas.md).

## proof-lean

`proof-lean examples/swap.proof`

Emit a conditional Lean theorem for a fully wired goal.

## discover

`discover examples/rank-symmetry.json`

Scan a numeric parameter for rank and symmetry changes. See [Discovery](Discovery.md).

## compare

`compare examples/metric-notebook.json`

Replay a metric strength comparison. See [Research notebooks](Notebook.md).

## live

`live examples/liveFlow.live 0.5`

Evaluate a connected laboratory graph at t in [−2,2]. See [Live labs](Live-Labs.md).

## flow-proof

`flow-proof examples/surgery.tsr`

List dependencies, diagnostics and open geometric obligations for two components.

## flow-lean

`flow-lean examples/surgery.tsr`

Export finite sample claims and conditional reconstruction for Lean.

## flow

`flow examples/neck.tsr`

Evolve a rotational metric and optionally cap both sides. See [Ricci flow](Ricci-Flow.md).

## import-lean

`import-lean examples/neck.lean`

Read literal square integer lists and closed equality claims as data. See [accepted syntax](Ricci-Flow.md).

## geometry

`geometry examples/metric-calculus.tsr`

Evaluate frame declarations, formulas and typed sampled components. Inspect the entries of the residual named check. Its name does not assert equality.

## sample

`sample examples/field-flow.tsr spin 1,2,3 0.01`

Evaluate a chart field at the given coordinates. The optional positive step controls centered finite differences for derivative nodes. Large or tiny steps may increase error.

## sweep

`sweep examples/dimension.tsr V actual`

Recompile for ranks 1 through 8. A literal with a fixed number of entries may become ill-typed. Successful instances are finite evidence.

## workbench

`workbench examples/distribute.tsr`

Project supported exact operations into a Tensor Space schematic. Keep the source to preserve types and exactness.

## lean

`lean examples/distribute.tsr`

Emit Lean source for supported exact constructions. Check the resulting file with Lean separately. Export alone cannot certify it.

## bounds

`bounds examples/replication.bounds backward`

Check a conditional map with optional comma-separated premise names disabled. This example breaks one route and demonstrates the countermodel.

## bounds-lean

`bounds-lean examples/replication.bounds`

Emit a conditional theorem. Order laws and used premises remain hypotheses. External citations have no computational force.

## reconstruct

`reconstruct examples/symmetry.observer.json`

Inspect the cost of detecting a symmetry violation. See [Observation Laboratory](Observation-Laboratory.md).

## instrument

`instrument examples/symmetry.instrument.json`

Wire weighted component tests and certify all paths. See [Adaptive instruments](Adaptive-Instruments.md).

## geometric-observer

`geometric-observer examples/seams.observer.json`

Detect sign obstructions and reconstruct sections. See [Geometric observer](Geometric-Observer.md).

## local-patch

`local-patch examples/local.patch.json`

Solve protected differences or select blocks of a shared displacement. See [Local corrections](Local-Corrections.md).

## spectral-inquiry

`spectral-inquiry examples/pulse.json`

Find a parity policy or a trace collision. See [Volume III](Reference-Manual-III.md).

## chain-placement

`chain-placement examples/chain.json`

Compare serial CPU and GPU placements with a transfer budget and optional timings. See [Volume III](Reference-Manual-III.md).

## tensor-price

`tensor-price examples/hub.json`

Minimize distance times log rank for a shared hub. See [Volume III](Reference-Manual-III.md).

## tensor-cycles

`tensor-cycles examples/cycles.json`

Transport permutation cycles through a tensor product. See [Volume III](Reference-Manual-III.md).

## seed

`seed examples/latin.seed.json`

Compile a finite operation from trusted clues. See [Seed compiler](Seed-Compiler.md).

## Worked program

[dimension.tsr](https://github.com/nemonesciat/TensorScript/blob/main/examples/dimension.tsr) · [Implementation](https://github.com/nemonesciat/TensorScript/blob/main/src/cli.mjs)

```text
# The antisymmetrizer I - swap on X tensor X.
space V = 3
space Plane = 2
def alternating<X>(I : X -> X) : [X X X* X*]
  direct = I[^i,_k] I[^j,_l] -> ^i,^j,_k,_l
  swap = I[^i,_l] I[^j,_k] -> ^i,^j,_k,_l
  return sub(direct,swap)
end
def contract<X>(R : [X X X* X*]) : X -> X
  return R[^i,^j,_i,_l] -> ^j,_l
end
def total<X>(A : X -> X) : Int
  return trace(contract(alternating(A)))
end
I = identity(V)
R = alternating(I)
partial = contract(R)
actual = trace(partial)
n = dim(V)
expected = mul(n,sub(n,scalar(1)))
assert actual = expected

# Reuse the same definition at a second dimension.
baseline = total<Plane>(identity(Plane))
two = scalar(2)
assert baseline = two
```

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
