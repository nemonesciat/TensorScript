# TensorScript · A working mathematical reference

[Verified rewrites and the Qwen experiment](Verified-Rewrites.md)

Use TensorScript to express a law, reconstruct it from finite observations and check the consequences by replay. Keep supplied assumptions, computed certificates and model predictions separate.

[Seed compiler, mathematical knowledge and verification](Seed-Compiler.md)

[Geometric Observer and Reconstruction](Geometric-Observer.md)

[Adaptive Observer and Instrument Laboratory](Adaptive-Instruments.md)

[Observation Laboratory](Observation-Laboratory.md)

[Linked objects and observation costs](Linked-Objects.md)

[Sheaves, local systems and descent](Descent.md)

[Cover refinement and higher gluing](Cover-Refinement.md)

[Synthetic geometry and sections](Synthetic-Geometry.md)

[Arithmetic modules and intersections](Arithmetic-Modules.md)

[Cohomology and synthetic spaces](Cohomology.md)

[Feynman diagrams and QED](Feynman.md)

[Theories, axioms and proof dependencies](Axioms.md)

[Diagrammatic proof laboratory](Diagram-Proof.md)

[Diagram translator and equivalence](Diagram-Translator.md)

[Additive maps and rank–nullity](Rank-Nullity.md)

[Dimension-independent map laws and linear certificates](Linear-Certificates.md)

[Linear algebra and change of basis](Linear-Algebra.md)

[Scalar extension and nonzero assumptions](Scalar-Extension.md)

[Exact scalar domains](Scalar-Domains.md) · [Mathematical conformance](Conformance.md) · [Exact witnesses and counterexamples](Finite-Evidence.md)

[Predicting the order of gradient updates](Schedule-Order.md)

[Recovering laws from perturbations](Reconstruction.md)

[Write a theorem](Theorem-Language.md) · [Second Bianchi, commutators and proof costs](Second-Bianchi.md)

[First Bianchi from one geometric hypothesis](First-Bianchi.md)

[Proof paths and the minimum cost of a rewrite](Proof-Paths.md)

[Guided language and proof roadmap](https://github.com/nemonesciat/TensorScript/blob/main/ROADMAP.md) · [Studio roadmap](https://github.com/nemonesciat/Tensor-Space/blob/main/ROADMAP.md)

[Studio views and tensor types](Studio-Views.md)

[Shared geometry and typed ports](Shared-Geometry.md)

[Tensor gluing on overlapping regions](Tensor-Gluing.md)

[Geodesic atlas and cut loci](Geodesic-Atlas.md)

[Geodesic neighborhoods and reconstruction](Geodesic-Neighborhoods.md)

[Covariant Taylor expansions and transport](Covariant-Taylor.md)

[Local Geometry Inspector · Taylor comparisons](Inspector.md)

[Intersections and local Jacobians](Neighborhoods.md)

[Topology · sphere eversion](Topology.md)

[Spacetime · light cones and geodesics](Spacetime.md)

[Metric-compatible symbolic geometry](Metric-Charts.md)

[Automatic covariant differentiation](Connections.md)

[Abstract indices and the Bianchi identities](Bianchi.md)

[Mathematical IR and symbolic algebra](Algebra.md)

TensorScript describes a mathematical calculation as named steps. A step records its type, inputs and result. Start with a question you can check by hand. Then change one assumption and inspect what changes.

**[Look up a name](Index.md) · [Browse the library](Library.md) · [Find a worked example](Examples.md) · [Read the design history](Provenance.md)**

[Discover rank and symmetry changes](Discovery.md) · Scan a parameter and refine a transition.

[Compare metric strengths](Notebook.md) · Replay an experiment and preserve observations.

[Build a recurrent laboratory network](Live-Labs.md) · Compare immediate and delayed metric response.

[Explore the soap film](Film.md) · Hold a wire fixed while changing the induced metric, area and local flux.

[Cross a seam](Seams.md) · Follow a vector, a covector and a mixed tensor between coordinate grids.

[Carry a tensor around a Möbius band](Holonomy.md) · Separate transport along a path from its closing identification.

[Run a diagram across geometries](Diagrams.md) · Transport each port before evaluating its node.

[Sculpt a surface in 3D](Sculptor.md) · Compare intrinsic and extrinsic curvature.

[Build a manifold and paint a metric](Atlas.md) · Carry tensors across square edges.

[Draw a path and measure curvature](Paths.md) · Compare transported tensors and shrink a loop to its first point.

## First calculation

A vector carries a displacement. A covector measures it. Can we move the measurement back through a linear transformation and obtain the same reading?

```text
space V = 2
space W = 3
A : V -> W = matrix(1,2,0,1,-1,3)
x : V = vector(2,1)
f : W* = covector(3,-2,1)
y = apply(A,x)
g = pull(f,A)
left = pair(f,y)
right = pair(g,x)
assert left = right
```

In [Tensor Space](https://nemonesciat.github.io/Tensor-Space/), open **Workbench → Labs → TensorScript**, paste the program and run it. Alternatively, use Node 24 in the repository and run `node src/cli.mjs run examples/pullback.tsr`. The file uses the equivalent indexed notation.

The forward route gives y = (4,1,1), then 3·4 − 2·1 + 1·1 = 11. The reverse route gives g = (2,7), then 2·2 + 7·1 = 11. Change the first coordinate of x from 2 to 3. Both readings should become 13. The [theory guide](Theory.md) explains why they always agree.

[Read the notation guide](Notation.md) for Einstein indices, slot order, common diagnostics and differences between evaluators.

## Choose a language section

| What you want to do | Where to start | What the result means |
| --- | --- | --- |
| Construct and contract arrays | [Exact algebra](Exact.md) | Integer components in specified bases |
| Reuse a calculation or prove a map identity | [Definitions and reasoning](Definitions.md) | Typed calls, finite checks or formal cancellation |
| Differentiate polynomials and integrate forms | [Charts](Charts.md) | Exact coefficient operations and separate numerical quadrature |
| Compute a connection or curvature | [Frames](Frames.md) | Real-valued samples at a coordinate point |
| Trace the assumptions of an inequality | [Bounds](Bounds.md) | Conditional consequences in a partial order |

## Work with the implementation

- [Execution and interchange](Execution.md) covers debugging, JSON, Lean, Tensor Space, recurrence and host functions.
- [Commands](Commands.md) lists each command with an invocation. [Implementation directory](Implementation.md) links exported symbols to source.
- [Theory](Theory.md) derives four examples. [Provenance](Provenance.md) links the project history, white paper and evidence policy.

This reference follows the source revision in the same checkout. The displayed development version identifies the language package. Tensor Space has its own release numbering.

[Rotational Ricci flow, cap surgery and Lean matrix import](Ricci-Flow.md)

[Mathematical proof canvas and Lean export](Proof-Canvas.md)

[Live laboratory nodes and connected simulations](Live-Labs.md)

[Arithmetic realizations](Arithmetic-Realizations.md)

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
