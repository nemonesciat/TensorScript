# Cohomology from sections and maps

[Open the laboratory](https://nemonesciat.github.io/Tensor-Space/cohomology-105.html) · [Conformance](Conformance.md)

Use `tsr cohomology examples/triangle.complex` for JSON. A .complex file is a dedicated TensorScript input to this command. It starts with domain Rat. Dimensions list the spaces from degree zero upwards. Write one consecutive d row per arrow, flattened in row-major order with outputs indexing rows. Lines beginning with # are comments.

```
domain Rat
complex Rim = 3,3
d 0 = -1,1,0, 0,-1,1, 1,0,-1
probe Rim 1 = 2,3,-4
probe Rim 1 = 2,3,-5
```

The three differences of vertex potentials sum to zero. The first probe sums to one, so no potential realizes it. The second sums to zero and the report supplies a primitive. Fill the triangle by adding a third dimension entry 1 and d 1 = 1,1,1 after d 0. The first probe now fails closure. The second remains a boundary.

## Reading the decomposition

A finite cochain complex obeys d² = 0. Each degree splits into boundaries B, chosen representatives for H = ker d / B, and lifts of the next boundaries. The report lists basis vectors individually. Differential, frame, inverse, map parts and induced matrices use rows. The frame stores the three lists as columns. Cokernel vectors represent a complement of the outgoing image in its target. A missing outgoing arrow has target zero. Exactness means H vanishes. The Euler characteristic is the alternating dimension sum, checked again using Betti numbers.

For a closed probe x, coordinates give its class. Subtract the corresponding linear combination of representatives to obtain the differential of primitive. In degree zero the primitive is empty. A surviving probe includes a detector annihilating every boundary with nonzero pairing against x. A nonclosed probe reports its defect and has no class. Representatives and dual rows depend on basis choices.

## Comparisons

```
domain Rat
complex Path = 2,1
d 0 = -1,1
map Identity : Path -> Path
f 0 = 1,0,0,1
f 1 = 1
map Collapse : Path -> Path
f 0 = 1,0,1,0
f 1 = 0
homotopy Slide : Identity ~ Collapse
h 1 = 0,1
sum Double = Path + Path
```

Supply f in each degree. The checker verifies commutation with d, computes induced matrices in quotient coordinates and tests invertibility in every degree. Supply h from degree i to degree i−1 for each i above zero to check f−g = dh+hd. A sum uses block diagonal arrows. Use equal degree ranges, 1–9 terms, dimensions 1–12 and up to 12 complexes. Rational literals use at most 12 digits per part. Intermediate bounds apply.

## Geometry without an embedding

For a + bx + cy + dxy the restriction y = x has coefficient rows (1,0,0,0), (0,1,1,0), (0,0,0,1). Its kernel is spanned by y−x up to sign. Stack projections as rows to impose simultaneous tests. The resulting finite obstruction spaces depend on the specified complex. No comparison with sheaf or synthetic arithmetic cohomology follows automatically.

## Evidence

Import cohomology(source) from src/cohomology.ts for the tensorscript/cohomology/1 report. Run `tsr cohomology-lean examples/triangle.complex` to export concrete inverse, adapted differential and square-zero identities after clearing positive denominators. Check the output with Lean. This checks matrix entries, excluding the parser, probes, homotopies, map claims and general quotient theorem. The separate conformance fixture proves triangle closure and invariance under adding a boundary with symbolic inputs. See src/cohomology-examples.ts for runnable programs.

## C1–C7 · Geometry from sections and maps

Build the algebra first. Give each stage a TensorScript interface, synchronized Tensor Space views, a wiki guide and exact, symbolic and Lean checks wherever available. Preserve witnesses and state each comparison's scope.

1. **C1 · Cohomological algebra.** First release handles finite rational cochains, kernels, images, quotient representatives, exactness, direct sums, induced maps and supplied homotopies. Extend to arbitrary grading, composition, chain conventions and adapters for manifold overlaps, exterior derivatives and Feynman cycles.
2. **C2 · Arithmetic modules.** Smith and Hermite forms with unimodular witnesses, integral lattices, torsion, valuation, localization and base change. Compare evaluation at 2 and 14 across primes.
3. **C3 · Synthetic spaces.** Named section systems, restrictions, refinements, tensor quotients and joint seam kernels. Check compatibility and compare with explicit chart examples.
4. **C4 · Filtered and measured objects.** Filtrations, weighted lengths, normalized growth, scale changes and tensor-compatible measurements. Separate finite samples from proved limiting hypotheses.
5. **C5 · Derived constructions.** Mapping cones, long exact sequences, quasi-isomorphism witnesses, spectral sequences, derived tensor products and Lean comparison theorems.
6. **C6 · Synthetic arithmetic Riemann–Roch.** Explore adjusted widths, seam energies, forest determinants, Euler predictions and finite spectral models. Flag cycles outside theorem hypotheses and distinguish supplied zeros from recovered data.
7. **C7 · Independent reproduction.** Test comparisons with ATG, audit assumptions, replay proofs, publish reproducible examples and identify unresolved steps.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
