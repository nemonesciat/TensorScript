# Cover refinement and higher gluing

[Open the laboratory](https://nemonesciat.github.io/Tensor-Space/covers-108.html) · [Synthetic geometry](Synthetic-Geometry.md)

## What is being reconstructed?

A finite nerve records which families of patches intersect. Each patch gets one capital letter. A facet includes every nonempty subset. Thus AB AC BC describes three pair overlaps, whereas ABC asserts a common triple intersection as well. We use constant rational coefficients. A nerve alone does not specify the shapes of the patches or determine an arbitrary underlying space.

```text
coarse = ABC
fine = AB AC BC
parents = A:A B:B C:C
degree = 1
data = 1,0,0
```

Read the fine data in lexicographic order AB, AC, BC. We seek patch potentials x with xB − xA = 1, xC − xA = 0 and xC − xB = 0. Subtract the second equation from the sum of the other two. The left side cancels and the right side gives 1. The row [1, −1, 1] detects the obstruction.

Change the fine facets to ABC. The same sum now fails on an actual triple, so there is no cohomology class for these data. Change the data to 1,1,0 and a primitive exists. Any two primitives differ by a cocycle one degree lower.

## Higher overlaps

In degree k, assign one number to each ordered (k+1)-fold intersection, oriented by ascending letters. The differential sums the faces with alternating signs starting positive. Each codimension-two face cancels with its opposite occurrence, giving d² = 0. Degree two asks whether triple data come from pair data. A quadruple tests bBCD − bACD + bABD − bABC.

The solver first reports any nonzero defect. For closed data it returns either a primitive or a detector annihilating every boundary and pairing nontrivially with the input. Only use the primitive field as a solution when status is boundary.

## Refinement

Each fine vertex has one declared coarse parent. The image of every fine simplex must exist on the coarse side. The pullback uses permutation signs and vanishes on repeated parents in positive degree. TensorScript verifies dF = Fd on every basis cochain. The induced map acts on cohomology in the C1 representative bases.

Lost vectors span its kernel. Detectors span the annihilator of its image. Nonzero pairings with a closed fine class prove that this class cannot come from the coarse side. All zero pairings mean it lifts as a class. A class can lift and still obstruct finding a primitive. Agreement in every degree establishes a quasi-isomorphism of the displayed rational complexes only. The parent rule defines a simplicial map. Geometric containment, good-cover hypotheses and reconstruction of a topological space require separate evidence.

## Commands and scope

Run `tsr covers examples/loop.cover` for JSON or `tsr covers-lean examples/loop.cover` for closed integer checks of the two frames and the concrete probe equations. The Lean file does not certify the nerve construction or induced comparison map. Import covers and coversLean from src/covers.ts. The five lines are ordered as above. Separate facets and parent pairs with spaces. Use at most twelve simplices per degree and facets of size at most four. Choose a positive degree present in the fine nerve. The vector accepts C1 rational literals. Nonconstant restrictions remain in the section laboratory.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
