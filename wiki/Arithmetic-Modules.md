# Arithmetic modules and intersections

[Open the laboratory](https://nemonesciat.github.io/Tensor-Space/arithmetic-106.html) · [Cohomology](Cohomology.md) · [Conformance](Conformance.md)

Run `tsr module examples/intersection.tsr A 2 3 b` for the JSON report at 2³. Omit b to skip the target test. Use an ordinary integer TensorScript program, an evaluated map and optionally a vector in its output space.

```
space Coeff = 2
space Values = 2
A : Coeff -> Values = matrix(1,2,1,14)
b : Values = vector(0,1)
```

The map sends the coefficients of a + bx to its values at 2 and 14. Their difference must be divisible by 12. The points coincide modulo 2, 4 and 3, then separate modulo 8 and 9. Separation alone does not restore invertibility. Modulo 8, the kernel has four elements. The target (0,1) fails even modulo 4, witnessed by the row (−1,1). Modulo 5 the target is reachable although it remains impossible over the integers.

## Reading the report

For an m by n matrix, left and right are unimodular matrices U and V with U A V = D in Smith form. The positive diagonal entries divide their successors. The trailing columns of V span the integral kernel. The cokernel has free rank m − r and one cyclic factor for each diagonal entry greater than one. The product of the positive entries is the index in the saturated image, also the ambient lattice index when r = m. A square determinant retains its sign.

Hermite form uses columns, H = A W. Its transpose has increasing pivot columns, positive pivots and reduced entries above pivots. Nonzero columns of H give a basis for the image lattice. These bases and inverse transformations use exact integers.

For a prime p let eᵢ be the valuation of the i-th nonzero Smith factor. The p-primary torsion has factors p^eᵢ for positive exponents. Together with the free rank this describes the localized presentation over ℤ localized at p. Unit pivots determine the rank over the field. At q = p^k put L = Σ min(k,eᵢ). Then

* kernel size = p^(k(n−r)+L)
* image size = p^(kr−L)
* cokernel size = p^(k(m−r)+L).

The generator list includes orders and original input coordinates. A failed target comes with a row annihilating A modulo the displayed divisor but pairing nontrivially with b. A successful target comes with one solution modulo q. The integral membership flag is independent of the selected prime.

## Cohomology with integral coordinates

Run `tsr integral-cohomology examples/triangle.complex 2 1`. Use integer differential entries. This interprets the displayed coordinates as standard integral lattices. It computes groups degree by degree, without lifting rational probes or comparisons. In the outgoing Smith basis, the incoming image must have zero rows in all nonkernel directions. The remaining rows present the integral cohomology group.

Compare baseChangedSize, the size of Hⁱ(ℤ) tensored with ℤ/q, with reducedSize, the size after reducing the complex first. For the two-term map multiplication by 2 in degree zero these sizes are 1 and 2 at q = 2. Thus the order of operations matters.

## API and evidence

Use integerInput in src/module-input.ts to evaluate a named map, then arithmetic(matrix,p,k,target) from src/arithmetic.ts. The matrix and optional target use decimal strings. integralModule computes the global report. localModule takes that report and computes one prime-power view. integralDegree takes dimension, incoming and outgoing matrices (empty at missing ends), p and k. Limits are 1–12 rows and columns, 24 digits per entry, p at most one million, and 1 ≤ k ≤ 32. Bounded elimination can reject large intermediate values.

Run `tsr module-lean examples/intersection.tsr A` and check the resulting file with Lean. The closed equations check both matrix transformations and their invertibility witnesses. They do not certify the parser, general classification theorem or local target algorithm. The conformance fixture independently tests the symbolic effect of the example basis changes. The finite laboratory models lattice intersections. Identifying a general synthetic arithmetic intersection needs additional comparison hypotheses.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
