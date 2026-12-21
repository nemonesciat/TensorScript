# Tensor gluing on overlapping regions

[Open the Tensor Gluing Laboratory](https://nemonesciat.github.io/Tensor-Space/gluing-092.html#tensorGluing). Run `tsr glue-fields examples/glue-fields-1.tsr` or use `tsr ir` for a replayable plan. The first example agrees on the equator but fails on either side. Change fieldC to match A, or choose blend to construct a different field.

```text
glueFields Equator
surface = sphere
A = -1,-0.35
B = 0,0.85
C = 1,-0.35
radius = 1.65
fieldA = I:1 R:0,1 P:1
fieldB = I:2,0,-1 R:0,1 H:-1
fieldC = I:1,0,2 R:0,1 P:1
mode = strict
grid = 80
```

## The field family

Use the unit sphere or flat square torus in [geodesic atlas coordinates](Geodesic-Atlas.md). The three open normal disks have a common radius in (0, π]. All pairwise overlaps matter, including disconnected pieces. Only the union is covered. Coordinates are radians.

Let z = sin(y) for latitude or the second periodic coordinate. Let V = grad z, I the identity, R the oriented quarter turn, P = V ⊗ V♭, and H = (RV) ⊗ (RV)♭. RP and RH mean composition on the left by R. Each symbol takes a comma-separated list of integer coefficients in ascending powers of z, through degree eight and within ±10⁶. Use each symbol at most once. Missing terms are zero. For a zero field write I:0.

## Why the overlap calculation works

Since |V|² = 1 − z², H = (1 − z²)I − P and RH = (1 − z²)R − RP. Reduction gives four integer polynomials a,b,c,d in the basis I,R,P,RP. The common oriented orthonormal frame (east, north) gives the component matrix

```
[ a   −b − d(1 − z²) ]
[ b    a + c(1 − z²) ]
```

At a sphere pole the frame is arbitrary and the remaining aI+bR is independent of that choice. On any nonempty open overlap, z ranges over an interval away from its extreme values. The matrix entries force all four difference polynomials to vanish there for equality. Polynomial uniqueness makes this equivalent to identical coefficients. Conversely identical normal forms give identical restrictions, including at critical points. Compatible restrictions determine one smooth field on the union. No check of triple intersections beyond the pairwise equalities is needed.

The comparison uses bounded exact integer arithmetic. Disk intersection uses floating point center distance less than twice the radius. Margins within 10⁻¹² of zero are marked uncertain. A differing pair in this band blocks strict output unless another definite conflict already blocks it. This is an analytic argument for the stated family with numerical geometry, without a Lean certificate.

## Evidence and construction

The grid gives 12–160 columns. Rows equal columns on the torus and approximately half on the sphere. Cell centers sample the maximum absolute component discrepancy in the common frame. Sample counts are not surface areas. The report includes the four coefficient differences per pair, sampled maxima and witness coordinates. A thin overlap can miss every cell and still fail the coefficient test.

Strict mode returns a glued field only when all required comparisons succeed. Blend mode constructs a new smooth endomorphism by normalizing the positive weights exp(−r²/(r²−dᵢ²)) inside each disk of radius r and setting them to zero outside. These weights vanish smoothly at the boundary. The result agrees with the unique input in regions covered once. Blending may change rank, determinant and other properties. It cannot prove the original data agree.

Use gluingPlan and gluingSource to parse and serialize, reduceField for the integer reduction, glueFields for the region check, gluingProbe for the local values and candidate blend, and resolvedField for the selected output or null outside its domain.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.49.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
