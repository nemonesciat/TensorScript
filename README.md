# TensorScript

[Recursive discovery](tools/discoveryGeometry/) · Invent second-generation rules and measure how they change shortest proofs.

[Proof planning laboratory](tools/lemmas/) · Mine, verify and reuse matrix lemmas under a search budget.

[Discovering relationships between operations](tools/relations/README.md) · Infer a binary rule, compose it, and test what small matrices hide.

[Improving the discovery procedure](tools/discovery/README.md) · Check candidate savings, specialize search and emit reusable Lean laws.

[Inventing definitions from earlier definitions](tools/recursive/README.md) · Run recursive vocabulary synthesis and replay the resulting TensorScript.

[Evolving a three-rule vocabulary](tools/vocabulary/README.md) · Synthesize pointwise transformations and replay their integer witnesses.

[Do local corrections interfere?](tools/overlap/README.md) · [Replay the overlap score](tools/overlap/score.mjs)

[Local corrections](wiki/Local-Corrections.md) · [Frozen Qwen comparison and replay](tools/local-patch/README.md)

[Verified rewrites and the Qwen experiment](wiki/Verified-Rewrites.md)

TensorScript turns mathematical descriptions into executable tensor programs with explicit assumptions and checks. Its research tools also work backwards, asking which laws follow from observations and which alternatives still fit. The [Seed Compiler](wiki/Seed-Compiler.md) reconstructs small multiplication tables, emits tensor contractions and tests whether a proposed law agrees with independent evidence.

[Research methods and results](wiki/Seed-Compiler.md) · [Proof and verification archive](tools/seed/README.md) · [Run the example](examples/latin.seed.json)

[TensorScript home and interactive proof](https://nemonesciat.github.io/TensorScript/) · [Search the reference](https://nemonesciat.github.io/TensorScript/#catalogue) · [First example](https://nemonesciat.github.io/TensorScript/examples/distribute.tsr/) · [JSON catalogue](https://nemonesciat.github.io/TensorScript/data/catalogue.json) · [Tensor Space experiments](https://nemonesciat.github.io/Tensor-Space/explore/) · [ATG questions](https://nemonesciat.github.io/Arithmetic-Tensor-Geometry/questions/)

[Gradient update order and Lean certificate](wiki/Schedule-Order.md) · [Reconstruct laws from perturbations](wiki/Reconstruction.md) · [Compare measurement designs](https://nemonesciat.github.io/TensorScript/#mask-study)

[Typed theorem language](wiki/Theorem-Language.md) · [Second Bianchi and the commutator probe](wiki/Second-Bianchi.md) · [Standalone modular proof](lean/SecondBianchi.lean)

[First Bianchi proof](https://nemonesciat.github.io/TensorScript/reference/wiki/first-bianchi/) · [Standalone Lean certificate](lean/FirstBianchi.lean) · [Prover review and development priorities](PROVER.md) · [Search and replay a proof](wiki/Proof-Paths.md) · [Guided language and proof roadmap](ROADMAP.md)

[Symbolic metric charts and Einstein divergence · 0.41](wiki/Metric-Charts.md)

[Automatic covariant differentiation and conditional Lean export · 0.40](wiki/Connections.md)

[Dimension-independent reasoning · 0.39](wiki/Bianchi.md)

[Mathematical IR and symbolic algebra · 0.38](wiki/Algebra.md)

[Parameter discovery](wiki/Discovery.md) · [Rank and symmetry scan](examples/rank-symmetry.json)

[Research notebook](wiki/Notebook.md) · [Metric comparison file](examples/metric-notebook.json)

[Recurrent metric feedback](examples/liveLoop.live) · [One-step metric lag](examples/liveLag.live) · [Replay semantics](wiki/Live-Labs.md)

[Live laboratory nodes](wiki/Live-Labs.md) · [Run a coupled graph](examples/liveFlow.live)

[Proof canvas language and Lean export](wiki/Proof-Canvas.md) · [Composition example](examples/composition.proof)

[Rotational Ricci flow, illustrative surgery and Lean matrix import](wiki/Ricci-Flow.md)

**[White paper · Edition 4 · From indexed expressions to inspectable evidence](paper/TensorScript.pdf)** · [Rebuild and reproduce](paper/README.md) · [Launch Tensor Space](https://nemonesciat.github.io/Tensor-Space/)

**[TensorScript wiki](wiki/Home.md) · [Language index](wiki/Index.md) · [Library](wiki/Library.md) · [Worked examples](wiki/Examples.md) · [Theory](wiki/Theory.md)**

TensorScript is an experimental language for inspectable tensor calculations. Use [exact integer and rational domains](wiki/Scalar-Domains.md) and ordered indices for exact calculations, symbolic maps for algebraic identities, polynomial charts for differential forms, and real frames for numerical geometry. [Choose an evaluator](wiki/Notation.md) or [follow a calculation through the implementation](wiki/Execution.md).

## 0.29 · [Dynamic geometry](wiki/Atlas.md#dynamic-geometry)

[Drive a painted metric](examples/dynamic.tsr) with arriving tensors and the Paper XIV recurrence.

## 0.28 · [Living atlas](wiki/Atlas.md#living-atlas)

Sample a tensor along a transported wire using [wireAt](examples/living-atlas.tsr).

## 0.27 · [Networks across painted charts](wiki/Atlas.md#networks-across-painted-charts)

[Transport two branches](examples/atlas-network.tsr) through a shared seam and inspect their reunion.

## 0.26 · [Multi-chart tensor networks](wiki/Diagrams.md)

Transport mixed sheets across orthogonal seams. [Run the rank-four ribbon](examples/ribbon.tsr) and compare a twist with an identity join.

## 0.25 · [Geometry for tensor diagrams](wiki/Diagrams.md)

[Run a forked diagram](examples/diagram.tsr) with metric-dependent transport on each wire.

## 0.24 · [Geometric surface sculptor](wiki/Sculptor.md)

[Compare intrinsic and extrinsic curvature](examples/sculpt.tsr) on a polynomial graph.

## 0.23 · [Manifold construction](wiki/Atlas.md)

Paint compatible metrics and transport tensors across turned and reversed seams. [Executable example](examples/atlas.tsr).

## 0.22 · [Paths and experimental curvature](wiki/Paths.md)

[Carry a vector around a sphere rectangle](examples/path.tsr) and compare the return angle per tangent area to Gaussian curvature.

## 0.21 · [Holonomy](wiki/Holonomy.md)

Compare [one and two laps](examples/mobius.tsr) with transport and holonomy.

## 0.20 · [Stitched charts](wiki/Seams.md)

[Change tensor components](examples/stitched.tsr) across an oriented seam and test the metric, pairing and inverse change.

## 0.19 · [Geometric integration](wiki/Film.md)

Run the [fixed-rim film](examples/film.tsr) to compare surface area, circulation and integrated flux. [GitHub wiki](https://github.com/nemonesciat/TensorScript/wiki)

## 0.18 · [Exterior calculus](EXTERIOR.md)

Run [Stokes on a curved patch](examples/stokes.tsr). Compute the Hodge dual of a two-form, verify the curl formula symbolically, then compare circulation and flux numerically.

## 0.17 · [Metric calculus](OPERATORS.md)

Run [the sphere height experiment](examples/metric-calculus.tsr) in the geometry evaluator. Compare the metric dual of the gradient with the differential, then trace the covariant derivative.

## 0.16 · [Directional metrics, Gram determinants and field operators](OPERATORS.md)

## 0.12 · [Numerical geometry](docs/GEOMETRY.md)

Explore named real frames, metric duals, contractions and projections in the experimental geometry dialect. [Typed slots](examples/typed-slots.tsr) · [Polar overlap](examples/metric-overlap.tsr) · [Metric to Einstein](examples/metric-schwarzschild.tsr)

## 0.11.1 · Dissect a tensor slot

Run `npm run tsr -- run examples/dissect.tsr` to see the two pieces of an order-three tensor. [How the integer checks work](LANGUAGE.md#slot-dissection).

## New in 0.11 · Polynomial fields

[Explore a Jacobian, differentiate a matrix field and check d² = 0](docs/FIELDS.md). Each chart has two or three real coordinates. The separate field dialect supports exact integer polynomial formulas and approximate probes. Try `npm run tsr -- sample examples/field-flow.tsr D 2,3,4 0.1`.

## 0.10 · Ordered symbolic mathematics

[Replay Jacobi without choosing matrices](docs/SYMBOLIC.md) or [inspect its independent Lean proof](lean/jacobi.lean). Run `node src/cli.mjs check examples/symbolic-jacobi.tsr` for the signed expansion.

## 0.9 · Generic spaces

[One program, eight dimensions](docs/GENERICS.md). Infer space parameters, follow the dual of a composite, and compare exact results with `node src/cli.mjs sweep examples/dimension.tsr V actual`.

## 0.8 · Calculus of definitions

[Run the three experiments](docs/CALCULUS.md) or [inspect a typed structure](examples/probe.tsr). Compose calls directly inside arguments and returns, then follow each intermediate back to its source. See the [release plan](ROADMAP.md).

## 0.7 · Cross-domain experiments

[Explore 25 library functions and seven domains](docs/DOMAINS.md). Inspect a finite witness, a local valuation certificate, a metric pullback or functoriality of the tensor square.

## 0.6 · Ordered tensors

[Run Ricci contraction](examples/ricci.tsr). Declare any finite list of slots subject to resource limits, reorder free indices and sum over repeated dual pairs. Inspect the [component equations](lean/ricci.lean).

## 0.5 · Proof maps

[Explore conditional implications](docs/BOUNDS.md) with abstract order relations, countermodels and Lean export. Run independently of your tensor programs.

## 0.4 · Mathematical library

[Explore 14 importable functions](docs/LIBRARY.md) with worked examples and inspectable definitions. Start with the Levi-Civita volume form, lower and raise an index, or compute curvature from connection data.

## 0.3 · Reusable typed functions

[Explore the Jacobi example](docs/FUNCTIONS.md) in Tensor Space 0.34 or later. Define one commutator, reuse it inside another function, and inspect each call from source through exact component arithmetic to a concrete Lean check.

## 0.2 · Follow a covector backwards

[Try the pullback](docs/SPACES.md). Send a two-component vector through a rectangular map, then pull a measurement back along the same map. Both routes give 11. The checker rejects a vector from the wrong space even if its dimension matches.

## Your first experiment

Open **Workbench → Labs → TensorScript** in Tensor Space 0.32 or later. Choose **Distribution**. The program evaluates (A + B)x in two ways.

```text
# Does (A + B)x equal Ax + Bx?
A = matrix(1,2,0, 0,1,0, 0,0,1)
B = matrix(0,-1,0, 1,0,0, 0,0,2)
x = vector(1,2,3)
sum = add(A,B)
left = apply(sum,x)
Ax = apply(A,x)
Bx = apply(B,x)
right = add(Ax,Bx)
assert left = right
```

Both sides give (3, 3, 9). Replace `right = add(Ax,Bx)` with `right = sub(Ax,Bx)` and press **Ctrl Enter**. The right side becomes (7, 1, −3). Follow the **Bx** input in the trace. Its first component is −2, so changing addition to subtraction increases the first coordinate by four.

Change it back and insert the calculations into the Workbench. Save the .tsr source to retain assertions. The Workbench receives an editable numerical copy.

## Use without Tensor Space

From this directory with Node 24, no runtime packages are required.

```sh
node src/cli.mjs check examples/pullback.tsr
node src/cli.mjs check examples/distribute.tsr
node src/cli.mjs debug examples/distribute.tsr left
node src/cli.mjs run examples/jacobi.tsr
node src/cli.mjs json examples/change-order.tsr
node src/cli.mjs source examples/distribute.json
node src/cli.mjs workbench examples/distribute.tsr
node src/cli.mjs lean examples/distribute.tsr
```

Replace the filename with `-` for standard input. The JSON command emits the program, while run emits computed decimal-string components and assertion booleans. Debug prints all steps or just the dependencies of a named value. Run, debug and check exit 1 on a false assertion. Invalid input exits 2. Translation commands can export unproved obligations.

## What has been checked?

The exact evaluator uses bounded integers or reduced fractions. [Lean](docs/LEAN.md) separately checks exported concrete equalities. The supplied general Lean theorem proves distributivity for all integer matrices and vectors of the specified dimensions. The [Jacobi example](examples/jacobi.tsr) checks one triple.

## Project guide

- [Language and typed graph](LANGUAGE.md) · [Example JSON](examples/distribute.json)
- [Architecture and Tensor Space audit](ARCHITECTURE.md) · [Integrity policy](MATHEMATICAL_INTEGRITY.md)
- [Development plan](ROADMAP.md) · [Review questions](REVIEW.md) · [Contributing](CONTRIBUTING.md)

The GitHub project is public. The package manifest disables accidental npm publication. The language is experimental and its interfaces may evolve.

## License

Original software is available under the [MIT License](LICENSE), copyright © 2026 nemonesciat. Third-party works and ATG publications retain their own terms.

[Recurrent systems and Paper XIV](RECURRENCE.md)

[Geodesic deviation along a metric field](TIDES.md)

[Metric sculpting and geodesic bundles](RELIEF.md)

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

[Geodesic atlas programs](wiki/Geodesic-Atlas.md) compose normal chart transitions, check a mixed tensor at one point and locate competing shortest paths on the unit sphere and flat torus.

[Tensor gluing](wiki/Tensor-Gluing.md) compares polynomial endomorphism fields across open chart overlaps and constructs smooth blends on their union.

[Shared geometry ports](wiki/Shared-Geometry.md) type and replay the disk link between Geodesic Atlas and Tensor Gluing.

[Studio view contracts](wiki/Studio-Views.md) preserve named slots and component indices when selecting a display.

## Publishing the reference

With Node 24 and npm ci, run `npm run pages` after updating the guides or example atlas. Review the generated files under `docs/` and commit them with their sources. GitHub Pages serves this directory from main. Preserve the public Search Console token in `tools/pages/verification.json`. The [retrieval benchmark](https://nemonesciat.github.io/TensorScript/data/benchmark.json) records the rank of a selected destination for eight editorial queries within this library. External indexing is separate.
