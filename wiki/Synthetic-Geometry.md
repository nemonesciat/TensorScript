# Synthetic geometry and sections

[Open the Section Laboratory](https://nemonesciat.github.io/Tensor-Space/sections-107.html) · [C1](Cohomology.md) · [C2](Arithmetic-Modules.md)

Run `tsr sections examples/triangle.sections` to get a tensorscript/sections/1 report. This dedicated input describes a finite diagram of rational vector spaces. It needs no embedding, mesh or metric.

```
glue Triangle
space A = 2
space B = 2
space C = 2
seam AB A B = 1,0;0,1 | 1,0;0,1
seam BC B C = 1,0;0,1 | 1,0;0,1
off CA C A = 1,0;0,1 | 1,0;0,-1
probe = 0,1,0,1,0,1
```

## Glue mode

The ambient space is the direct sum of the declared spaces. A seam gives two maps to the same overlap. Write rows separated by semicolons and entries separated by commas. The left matrix multiplies the first endpoint and the right matrix multiplies the second. The residual is left minus right. Both matrices must have the same row count. The joint section space is the kernel of the vertically stacked residuals.

Each identity seam in the example identifies two vectors. The third seam is disabled. Replace off by seam to require agreement after reflecting one component. The probe now has residual (0,2) at CA. Only the common horizontal direction survives. Replace the reflection by the identity to get two dependent equations and two independent sections.

The affine patch example uses coefficients (a,b) of a + bx and (c,d) of c + dy. Requiring a + b = c glues values at x = 1 and y = 0. Requiring b = d also glues slopes in the translated coordinates y = x − 1. The conformance fixture proves the translated evaluation and slope identities.

## Tensor mode

```
tensor Corners
space X = 2
space Y = 2
seam First X Y = 1,0 | 1,0
seam Last X Y = 0,1 | 0,1
probe = 0,1,1,0
```

Now the ambient space is a tensor product. Each test tensors the endpoint maps with identities on all other axes, using declaration order and the last index varying fastest. A test passes when its output is zero. The endpoint target dimensions can differ. For quotient maps this realizes the kernel of their tensor product. Here the two off-diagonal components survive. This test accepts tensors that need not vanish separately on either axis.

## Witnesses and comparisons

The report lists coordinates, active rows, basis vectors, residuals at every seam including inactive ones, and classifying coordinates for a compatible probe. Each prefix of active seams is a refinement by additional equations. lost records the dimension removed at that step. excluded gives one previously allowed vector ruled out by that step. Each vector in inclusion expresses a new basis vector in the preceding basis. The order affects these witnesses. The final kernel is independent of row order.

A dependence witness is a row of coefficients annihilating the stacked operator from the left. It records a relation between tests. A failed probe concerns one candidate. The homogeneous system always admits zero.

Import readSections, sectionSource and sections from src/sections.ts. The complexSource field supplies a C1 complex in degrees zero and one, or just degree zero when no tests are active. Run `tsr sections-lean examples/triangle.sections` for the concrete C1 frame equations and check them with Lean. These do not prove the translation from geometric data. Integral matrices can also be analyzed on their displayed standard lattices in C2. For the two scalar tests A − B and A + B only zero survives over the rationals. In characteristic two the tests coincide.

## Scope

Declare 1–12 spaces with combined dimension at most 12, then at most 12 seams with distinct endpoints and at most 12 active output rows. Names start with a letter and use letters, digits or underscores. Give an optional single final probe in ambient coordinates. Use integers or rational fractions with up to 12 digits per part. Assembled matrix entries must also fit C1 literal limits. Lines accept # comments.

These are finite linear section systems. Higher overlaps, directed systems of covers and analytic limits require additional structure. No identification with the full synthetic arithmetic cohomology theory is assumed.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
