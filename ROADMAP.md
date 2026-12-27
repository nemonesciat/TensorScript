# TensorScript development contract

## C1–C7 · Geometry from sections and maps

Build the algebra first. Give each stage a TensorScript interface, synchronized Tensor Space views, a wiki guide and exact, symbolic and Lean checks wherever available. Preserve witnesses and state each comparison's scope.

1. **C1 · Cohomological algebra.** First release handles finite rational cochains, kernels, images, quotient representatives, exactness, direct sums, induced maps and supplied homotopies. Extend to arbitrary grading, composition, chain conventions and adapters for manifold overlaps, exterior derivatives and Feynman cycles.
2. **C2 · Arithmetic modules.** First release covers Smith and column Hermite forms with unimodular witnesses, integral lattices, torsion, valuations, local invariants and base change. Compare evaluation at 2 and 14 across prime powers. Next extend the presentation to maps between quotient modules and explicit local comparison morphisms.
3. **C3 · Synthetic spaces.** First release includes finite rational section diagrams, restrictions, refinement by additional tests, joint tensor quotient kernels, affine chart comparisons and C1/C2 handoffs. C3.2 adds finite nerve pullbacks, triple and quadruple overlaps, lost classes and reconstruction witnesses over ℚ. C3.3 adds cellular sheaves, local systems and exact seed extension through triple intersections. Next add morphisms and refinement with nonconstant coefficients, then certify comparison theorems.
4. **C4 · Filtered and measured objects.** Filtrations, weighted lengths, normalized growth, scale changes and tensor-compatible measurements. Separate finite samples from proved limiting hypotheses.
5. **C5 · Derived constructions.** Mapping cones, long exact sequences, quasi-isomorphism witnesses, spectral sequences, derived tensor products and Lean comparison theorems.
6. **C6 · Synthetic arithmetic Riemann–Roch.** Explore adjusted widths, seam energies, forest determinants, Euler predictions and finite spectral models. Flag cycles outside theorem hypotheses and distinguish supplied zeros from recovered data.
7. **C7 · Independent reproduction.** Test comparisons with ATG, audit assumptions, replay proofs, publish reproducible examples and identify unresolved steps.

**Finite evidence** · [Replay integer assertions](wiki/Finite-Evidence.md) with ordered slots, exact values and one-based coordinates. The first common corpus now checks agreement across these methods.

**Implemented experiments** · [Operation metadata and prover review](PROVER.md) covers the six numerical wire operations in L1. [Proof paths](wiki/Proof-Paths.md) gives a finite rewrite search, independent replay and one Lean optimality proof. The general roadmap remains open.


## Axiomatic development

This track runs alongside the seven language stages and preserves the existing contracts. See [the theory reference](wiki/Axioms.md) and [visual editor design and acceptance tests](docs/AXIOMATICS.md).

1. **A1 · Theories and declarations.** Implemented for typed equations, fixed objects and named local axioms.
2. **A2 · Inheritance and dependency audits.** Implemented for the same fragment, including premise withdrawal impact and conditional Lean exports.
3. **A3 · Axiom Explorer.** Planned interactive dependency graphs, source inspection and reversible experiments.
4. **A4 · General diagrammatic rewriting.** Planned typed matching, context proofs, rule application and replay. Current Bianchi puzzles remain guided.
5. **A5 · Countermodels and independence.** Separate failure of a script from refutation in a model.
6. **A6 · Independent certificate checking.** Minimize trusted replay code.
7. **A7 · Lean correspondence.** Formalize translation correctness for each mathematical theory.
8. **A8 · Proof geometry and arithmetic cost.** Study witnesses, path transformations and resource bounds.

## Seven stages for a general mathematical language

These milestones organize the detailed contracts below. Track support per operation and domain. A passing example establishes only the stated scope.

1. **Semantics audit.** Inventory accepted syntax, domains, undefined cases and resource limits. Pair each supported operation with a positive example and a rejected misuse.
2. **Types and scalar domains.** Preserve named spaces, dimensions, ordered variance, basis, units and assumptions across boundaries. Require explicit domain conversions. The conformance binder now checks named integer slots, dimensions and signed swaps. The [scalar domain contract](wiki/Scalar-Domains.md) now covers exact Int and Rat programs. [Scalar extension](wiki/Scalar-Extension.md) implements ℤ → ℚ on typed inputs. Next cover units, other domains and explicit conversion laws.
3. **Symbolic and concrete evaluation.** [Mathematical conformance](wiki/Conformance.md) compares every specialized component against its collected polynomial or guarded quotient. Two-dimensional inverse and metric examples track nonzero determinants. [Linear algebra](wiki/Linear-Algebra.md) now includes guarded square inversion, mixed-slot basis changes and exact rectangular reduction. [Dimension-independent map laws and certificates](wiki/Linear-Certificates.md) covers directional inverses, frame changes, generalized inverses and independent replay of rank and solution witnesses. [Additive laws and rank–nullity](wiki/Rank-Nullity.md) now connect signed path expansions and split certificates to Mathlib dimension theorems. Next extend symbolic dimension reasoning to sums and intersections of subspaces and bounds on ranks of composites. Test duality, rectangular traces, Jacobi and signed contraction in Lean. Extend the corpus to generics, higher ranks, changes of basis and randomized inputs with reproducible seeds.
4. **Differential geometry.** Test coordinate changes, tensor fields, connections, curvature and transport across charts. Record regularity, chart boundaries and singular cases. Separate exact identities from numerical convergence.
5. **Reusable mathematics.** Stabilize generic functions, structures, imports and library specifications. Replay one law at multiple dimensions and in downstream projects without editing its definition.
6. **Proof construction and replay.** Keep hypotheses, derivations, costs and witnesses. Check both true and intentionally false exports with a pinned Lean version. Extend fixed-dimension polynomial checks to reusable quantified results. Audit each backend's trusted translation.
7. **Stable specification.** Publish the grammar, typing and evaluation rules, evidence levels, versioned interchange formats and migration guarantees. Gate releases on the conformance corpus, documentation examples and downstream compatibility.

The first cross-stage suite covers fixed-dimensional integer and rational fragments. Passing it leaves the remaining requirements open.


## Guided roadmap · mathematical objects, constructions and evidence

**Baseline** · TensorScript 0.49-dev, Tensor Space 0.92-dev. Follow this sequence together with the [studio roadmap](https://github.com/nemonesciat/Tensor-Space/blob/main/ROADMAP.md). The items below are design targets. Existing domain-specific programs, CLI commands and v1 IR remain supported during migration. Older notes follow for historical context.

### L1 · A shared type contract for studio objects

Start alongside S1. The current [IR](src/ir.ts) distinguishes several mathematical modes. Keep their parsers and introduce typed inputs and outputs at their boundaries. TensorScript owns mathematical validity and evaluation. Tensor Space owns object identity, layout, editing and scheduling.

- [ ] Describe each value by kind, scalar domain, named spaces, dimensions, variance, basis, chart, metric or connection if required, units, exactness and assumptions. Record which fields apply to each kind.
- [ ] Implement the first shared types for disk geometry, a field on a chart, a value at a point, a sampled array with labeled axes and an evidence record. Preserve the base point when sampling a field.
- [ ] Specify explicit operations to restrict, sample, change frame, project, sweep and compare. Distinguish a reversible coordinate conversion from a lossy projection or a numerical approximation. Report the offending port, expected type, supplied type and a possible remedy.
- [ ] Round-trip source and versioned IR. Reject altered metadata. Keep witness references and source spans through elaboration. Make source edits and graphical edits converge on one validated program.

**Exit test** · Reuse Atlas geometry in Gluing. Reject an attempt to use a single point tensor as a whole field. Reject equally sized indices from unrelated named spaces. A rejected edit preserves the last valid program. The same source evaluates in the CLI and the pinned studio build.

### L2 · Preserve the construction before simplification

Use the [mathematical integrity rules](MATHEMATICAL_INTEGRITY.md) for every result. Keep four questions distinct.

| Question | Proposed record | What to check |
| --- | --- | --- |
| What does this expression denote? | Typed expression, domain and hypotheses | Equality by a specified method in that domain |
| How was it obtained? | Ordered trace of typed operations with source references | Endpoints, revisions, premises and intermediate values |
| Can one execution be changed into another? | Local rewrite witness, pictured as a square | Matching boundary, rule ID, substitutions and side conditions |
| How are two rewrite scripts related? | Explicit higher witness, pictured as a cube | Matching faces and an allowed coherence rule |

Preserve the submitted trace before normalization. Store the reduced expression and the transformation that produced it separately. Record proof-relevant witnesses as inspectable data. Distinguish equality, equivalence, a coordinate isomorphism, homotopy and parallel transport. For example, two routes between the same points can produce different transport around curvature. A closed loop alone licenses no identity rewrite.

**Exit test** · Replay the gluing example. H = (1 − z²)I − P gives a local algebraic rewrite. Copying A to C changes the input. Blending constructs another field. The checker must distinguish all three even if one probe gives identical values. A camera operation never appears as a mathematical inference.

### L3 · ATG proof-path benchmark

Implement a small independent replayer before general proof search. Start with a 2 × 2 identity matrix T. Set A(T) = diag(2,1) T and B(T) = T diag(1,2). Their left and right actions commute. A word with i copies of A and j of B sends I to diag(2ⁱ,2ʲ). Keep the words even when they denote the same composite.

For a chosen modulus m count a collision at each nonempty proper prefix where 2ⁱ and 2ʲ agree modulo m. Permit only adjacent swaps AB ↔ BA. Track three quantities separately.

- **Path cost** counts collisions on one word.
- **Proof area** counts swaps in one rewrite script.
- **Proof height** is the largest path cost across the initial, intermediate and final words.

For three copies of each letter enumerate all 20 words. Compare AABABB with BBABAA at modulus 5. Both cost zero. At budgets 0, 1 and 2 the start reaches 2, 6 and 20 words respectively. The target first becomes reachable at 2, in seven swaps. Replay supplies an upper bound. Exhausting smaller budgets and breadth-first distances supplies the minimality argument for this finite graph. Regression cases include modulus 3 with no zero-cost words and modulus 9 with two zero-cost components at this size. Keep those finite claims separate from a theorem for all n.

Then add an independent commuting C, for example scalar multiplication by 3. Compare ABC → BAC → BCA → CBA with ABC → ACB → CAB → CBA. Display their squares on the cube of subsets. Require a checked coherence witness before identifying the scripts. Do not infer coherence from endpoint equality.

**Exit test** · Reject a nonadjacent swap, a false budget and a forged minimum. Replay the same witness in the CLI and Proof Canvas. Report legitimate alternate scripts separately. The associated [ATG proposal](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/wiki/Arithmetic-homotopy-and-the-cost-of-a-proof) and [reference enumerator](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/blob/main/notes/applied-atg/path_cost.py) are research context. Keep the fixture self-contained.

### L4 · Small checker and formal bridge

- [ ] Specify a versioned witness format with rule identifiers, input hashes, types, hypotheses, intermediate boundaries, proof obligations and expense measures. Develop an independent checker with a small documented trust boundary. Let search and visualization propose steps.
- [ ] Separate reproducible numerical observations, exact instances, exhaustive checks, symbolic derivations, conditional statements and independently checked propositions. Track evidence at claim level. Invalidate dependent claims on semantic edits.
- [ ] Start Lean integration with the matrix interchange lemma and concrete trace replay. Keep computational witnesses in data types. Use propositions for what the checker establishes. Archive the declaration, imports, hypotheses, checker version and outcome. Present unproved translations and numerical geometry assumptions explicitly.
- [ ] Compare source semantics, IR and evaluation on a small conformance suite. Make unsupported statements fail visibly. A verified lemma does not certify the entire UI, parser, numerical solver or compiler.

**Design influences.** Homotopy type theory motivates treating paths and higher identifications as meaningful objects. The square and cube above are finite combinatorial models. They do not implement a cubical type theory or assume univalence. [Rattle](https://github.com/anthropics/rattle) motivates explicit contracts and clarity about the scope of verification. [AnTT](https://github.com/anthropics/rattle/blob/main/antt/README.md) supplies a concrete Cartesian cubical example. Both are research previews. Keep them as design references. A future experiment with a cubical backend needs its own semantics, checker and comparison against existing examples.

### L5 · Expressive mathematics and independent use

Build named modules, stable packages, reusable generic definitions and precise diagnostics. Extend arbitrary-rank symbolic contractions, signed permutations, multi-term symmetries, differential forms, bundles, connections, quotient and boundary maps. Use the contracted Bianchi identity as a running example. Track the metric, connection, conventions and every hypothesis through the derivation. Test a broken premise.

Expand the domain library in stages. Cover exact rationals and complex values, certified intervals, sparse and batched computations, contractions with cost estimates, and explicit numerical error policies. Add transforms, variational calculus and spectral methods with their domain and boundary assumptions. Establish a reference evaluator and benchmarks before optimizing CPU or GPU code. Require explicit consent in the program for floating-point reassociation.

### L6 · Release contract

Publish a language specification, conformance suite, formatter, editor diagnostics, debugging traces, documented Python and Julia interchange and portable package manifests. Update the whitepaper and wiki against the same runnable examples. A reader must be able to reproduce a research result headlessly, inspect all assumptions, change a premise and find the first invalid step. Keep speculative research labeled separately from shipped language features.

---

## Historical plans and implementation notes

0.41 derives and checks Einstein divergence for polynomial chart metrics. Next extend the rational domain, simplify common polynomial factors and certify the symbolic translation.

0.40 generates local curvature, product derivatives and cyclic Bianchi summands. Lean checks the conditional integer cancellation. Future work includes checked expansion, nested derivatives, metric compatibility and coordinated changes of frame.

0.39 implements bounded abstract index reductions and cyclic relations. Next connect covariant derivative expansion to checked definitions and export elimination steps for independent verification.

## Standalone mathematical language · delivery order

1. Unified types and versioned mathematical IR. Start with exact tensors, polynomial charts and live networks. Extend to manifolds and evidence graphs.
2. General symbolic expressions, typed contractions and canonical forms. Start with bounded component polynomials alongside ordered map words. Add dimension-independent index rules.
3. Explicit assumptions and audited rewrites. Begin with signed slot swaps, then cyclic identities, multi-term relations and conditional simplification.
4. Rational, real, complex, polynomial and modular domains with checked conversions and characteristic restrictions.
5. Symbolic differentiation, geometric differential operators, connections and curvature. A long-term test is a derivation of the contracted Bianchi identity with metric and connection hypotheses.
6. Plan contractions and report work, peak memory and intermediate dimensions. Distinguish information loss, lattice index, prime valuations, distortion and conditioning. Each needs its own domain and composition law. Require permission for floating-point reassociation.
7. Modules, namespaces, reusable packages and versioned interfaces.
8. Native compilation, Python interoperability, CPU and GPU backends with reference comparisons.
9. Proof-producing transformations and independent Lean checking with explicit hypotheses.
10. Complete language specification, conformance suite and portable reference implementation.

At each stage run a small exact case, a deliberately broken identity and a larger laboratory in Tensor Space. Preserve readable source and separate observations from certificates.

The reference baseline is 0.7. Each stage below needs a runnable example, a failing case, a guide, regression tests, a Tensor Space counterpart and a review of evidence boundaries. Keep old projects readable. Versions designate goals, not dates.

## Mathematical studio roadmap

0.35 adds deterministic synchronous delays in live graphs. Next priorities are coordinate-aware metric types, configurable physical time, convergence and error reports, reproducible experiment manifests, and independent proof checking with explicit assumptions.

**Located diagrams.** [Vertex transport](wiki/Diagrams.md) supports surface charts times a flat line. Extend to typed arbitrary-dimensional ports, cross-chart routes and explicit connections.

**Embedded surfaces.** [Sculpted graphs](wiki/Sculptor.md) now supply analytic induced metrics and extrinsic curvature. Next generalize to regular parametric immersions and track normal orientation on overlaps.

**Square atlases.** [Painted patches](wiki/Atlas.md) now support rigid edge identifications and path transport. Next add vertex angle diagnostics, more general overlap maps and adaptive integration.

**Paths and curvature.** The Path Laboratory uses editable cubic curves, vector, covector, frame and tensor transport, comparisons at shared endpoints and shrinking-loop estimates. Extend to multiple charts, path-dependent connections, arbitrary loops through seams and full curvature operators in higher dimensions.

**Manifold construction.** Build patches and atlases, stitch edges and faces, extrude, introduce handles and twists, paint metrics and browse higher-dimensional slices. Keep embedding, topology and intrinsic geometry distinct.

**Editable fields.** Add stress, strain, electromagnetism, flow, vorticity, Riemannian and Lorentzian metrics, gauge connections, diffusion and conductivity with compatible operators and units.

**Bidirectional representations.** Synchronize geometry, schematic, TensorScript, indexed notation and evidence where translation is defined. Preserve noninvertible choices and source provenance. Every new object should support construction, inspection, execution, composition, editing, serialization, documentation and independent checks wherever applicable.

**Experiment notebook.** Save scenes, conjectures, parameter sweeps, derivations, counterexamples and evidence in replayable, publication-ready sequences.

**Arithmetic transport.** Compare displacement, orientation, distortion, arithmetic cost, retained information and history dependence on common paths. Require explicit definitions and composition laws before reporting ATG observables.

## Implementation priorities after 0.17-dev

[Executable inventory and examples](OPERATORS.md). The version numbers below are original design targets. Newer release numbers also include work on recurrence and geometry. A release number alone does not mark a target complete.

1. **Exterior calculus.** Scalar metric calculus and vector divergence landed in 0.17. Next extend derivatives through arithmetic on fields, add exterior products, Hodge star and metric curl with explicit orientation.
2. **Volumes and subspaces.** Exterior products, induced metrics, surface and volume measures, coarea, pullbacks and singular directions. Test reparametrization and track orientation separately from magnitude.
3. **Integration and transforms.** Define integrals with bounds, units and convergence information. Begin with the one-sided Laplace transform of exponentials and verify its convergence domain. Add Fourier transforms and sampled transforms with explicit normalizations.
4. **Dynamics.** Time-dependent metrics, variational equations, moving frames, Lyapunov spectra and ATG recurrent examples. Compare refinement levels before reporting sensitive quantities.
5. **Composition and proof.** Connect field, geometry and exact programs with typed interfaces. Preserve provenance and add Lean-checked identities for exact subexpressions. Grow the package catalog and category and cost interfaces alongside these experiments.

## Original milestones

| Version | Goal | Acceptance experiment |
| --- | --- | --- |
| 0.8 | Calculus of definitions | Expand nested typed calls, inspect local bindings and trace their source. Run Jacobi, supplied Einstein data and lattice costs. Reject capture and recursion. |
| 0.9 | Generic spaces and types | Instantiate one construction in two dimensions and reject a substitution of unrelated equal-sized spaces. Inspect dual ports and units. |
| 0.10 | Symbolic algebra | Normalize the twelve Jacobi terms with ordered products. Replay cancellation steps and refuse division without a nonzero premise. |
| 0.11 | Differentiation and fields | Compare exact polynomial derivatives with sampled slopes. Track the domain, chart and error. Check exterior differentiation twice gives zero on smooth examples. |
| 0.12 | Manifolds and connections | Change charts on an overlap. Compare metric, connection and curvature laws, then transport a frame around a loop and inspect geodesic deviation. |
| 0.13 | Categories and morphisms | Type objects, arrows, identities and tensor products. Compare both paths of a naturality square and retain an obligation when equality is unknown. |
| 0.14 | Observables and costs | Attach measurements to wires and paths. Replay prime costs under composition and exhibit a failure of additivity for rank defect. |
| 0.15 | Proof construction | Export quantified statements, assumptions and source links to Lean. Check the exact declaration independently and invalidate evidence after edits. |
| 0.16 | Mathematical packages | Rebuild an offline catalog from pinned modules. Resolve imports deterministically, detect cycles and reject altered dependencies. |
| 1.0 | Stable specification | Publish grammar, semantics, graph schema, compatibility policy and conformance corpus. Round-trip supported diagrams and replay prior projects. |

## Design commitments

- Build from types, numeric domains, variables, equality and expressions through sets, fields, modules, spaces and duals. Add tensor products, contractions, permutations, symmetries, linear and multilinear maps, differentials and pullbacks. Define metrics, algebras, manifolds, bundles, gauge connections and curvature above those foundations.
- Keep one typed graph for script, Einstein indices, Penrose wires, execution, sheets, geometry, LaTeX and Lean. Record losses during translation. Make charts, bases, units, exact integers and rationals, prime fields, real approximations and complex domains explicit.
- Allow reusable structures with named fields. Include source stepping, watches, breakpoints, execution history, dependency invalidation, editable visual expansion and reverse translation wherever semantics survive. Compare optimized and parallel evaluators with the reference under an explicit error contract.
- Build the geometry workshop from metric and inverse through Levi-Civita, Riemann, Ricci, scalar curvature and Einstein. Show light cones, bases, local coefficients, Weyl and Ricci contributions. Distinguish supplied data from derived geometry.
- Keep functor laws and naturality as obligations. Give each observable its hypotheses, equivalence relation and composition law. Explore distortion, valuation, rank defect, volume, execution cost, information loss, memory and proof cost. Include ATG observation fixtures and test path dependence.
- Preserve separate records for definitions, computations, experiments, symbolic steps and kernel checks. Record inputs, dependencies, conventions, witnesses and proof provenance per panel. Continue the review process in the white paper.

# Development plan

**Long-term goal.** A mathematician can express a construction once, inspect its dependencies, run it, share the inputs and attach independently checked evidence.

| Stage | Language work | Tensor Space counterpart | Acceptance test |
| --- | --- | --- | --- |
| 0.1 foundation | Integer maps, vectors, typed JSON and Lean export | Editor, trace, insertion | Exact round trips, negative tests and an independent proof |
| 0.2 | Named spaces, dimensions, duals and variance | Inspect ports and show type mismatches | Reject an invalid contraction of equal-sized but unrelated spaces |
| 0.3 · Functions | Typed parameters, composition and local scope | Inspect expanded calls and source lines | No variable capture, reproducible inlining |
| 0.4 · Library | Offline imports and exact examples | Search, inspect and insert | Each import agrees with its editable source |
| Interchange | Supported reverse schematic translation and versioning | Synchronized edits | Same typed graph after supported round trips |
| Debugging | Breakpoints, watches and execution history | Linked component traces | A dependency change invalidates stale evidence |
| Tensor algebra | Indexed tensors, contraction, permutations, symmetries | Penrose diagrams and sheets | Compare against direct enumeration |
| Arithmetic | Rationals, prime fields, valuations and ATG fixtures | Arithmetic workshops | Exact examples and explicit precision loss |
| Proofs | Quantified declarations, rewrite rules, Lean correspondence | Visual proof steps | Verified exported statements with assumptions and source mapping |
| Distribution | Versioned modules, catalog and machine API | Shareable projects | Reproduce a pinned dependency graph offline |
| Geometry | Complex domains, fields, derivatives and charts | Quantum and spacetime labs | Validate coordinate changes and numerical errors |
| Optimization | Alternative evaluators and parallel execution | Larger models | Agreement with the reference evaluator under a stated error contract |

Continue visual and research development alongside the language. Each milestone should ship a small experiment, user guide, negative example and regression tests. Existing Tensor Space projects remain readable. Advance by evidence rather than fixed dates.

## From components to fields

Extend the type system first with lists of named upper and lower slots, alternating blocks and basis changes. Then add coordinate charts and derivative data with explicit units and domains. Distinguish supplied components, exact differentiation and numerical approximations. Connections need their own transformation law. Use one contraction graph for index notation, diagrams and numerical evaluation. Compare results across charts and require explicit assumptions for each theorem.

## Static spherical spacetimes

[Spacetime programs](wiki/Spacetime.md) derive mixed Einstein components from F(r) and trace light or massive particles in a static region. Run `tsr spacetime examples/spacetime-1.tsr`. The IR stores exact expressions and launch data. Trajectories are numerical.

## Sphere eversion

[Topology programs](wiki/Topology.md) follow a material point on an immersed sphere, measure its induced metric with Gram operators and push a vector and its tensor square into ambient coordinates.

## Intersections and local maps

[Local programs](wiki/Neighborhoods.md) evaluate patches, Jacobians, numerical rank and tangent errors for eversion and three-component maps of two variables. Eversion programs also return pairs of crossing coordinates.

## Local Geometry Inspector

[Inspect field components](wiki/Inspector.md) at up to four probes. Compare degree-zero through degree-six Taylor approximations on the same coordinate slice and inspect sampled errors.

## Covariant Taylor comparisons

[Covariant Taylor programs](wiki/Covariant-Taylor.md) compare fields in a shared tangent space, including two routes to one endpoint, through order six on positive definite surface charts.

## Geodesic neighborhoods

[Neighborhood programs](wiki/Geodesic-Neighborhoods.md) reconstruct angular separation and normal-coordinate metric coefficients from a metric jet at one center. Compare through degree seven with independently traced geodesics.

### Observation and evidence

The finite observation API records evaluated components, row choices and two explicit arithmetic circuits. Next distinguish a fixed observer from an adaptive transcript, introduce shared subexpressions and count installation, fresh evaluation and update work separately. Require typed input promises and cost models before comparing strategies. Keep replayable upper bounds distinct from lower-bound arguments.
