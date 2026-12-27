# Sheaves, local systems and descent

[Open the lab](https://nemonesciat.github.io/Tensor-Space/descent-109.html) · [Cover refinement](Cover-Refinement.md) · [Section systems](Synthetic-Geometry.md)

## Transport across three frames

```text
patch A = 1
patch B = 1
patch C = 1
seam AB = 2 | 1
seam BC = 3 | 1
seam AC = 6 | 1
triple ABC = 3 | 1 | 1
seed A = 1/2
```

A patch declares a rational vector space. Each seam has two restriction matrices into a common overlap space. AB here requires 2a = b. Starting at a = 1/2 forces b = 1 and c = 3. Going directly from A to C agrees. The triple declares restrictions from AB, AC, BC in that order. The two paths from each vertex into the triple must agree as maps, even for vectors other than the seed. Changing 6 to 7 violates this condition.

## Mathematics

This is a cellular sheaf on a finite simplicial complex through dimension two. Each nonempty face has a vector space and inclusions give compatible linear maps to higher faces. When every map is invertible the diagram is a local system. Transport through a seam with maps L and R then sends x to R⁻¹Lx. General restrictions may lose information or prevent extension.

The degree-zero differential on AB is Rb − La. The next differential on ABC is the alternating sum of restrictions from BC, AC and AB with signs +, − and +. TensorScript verifies the square is zero before computing cohomology. The kernel in degree zero is the space of compatible families. These data alone do not establish descent for an unspecified topological space.

## Reading the result

Run `tsr descent examples/frames.sheaf` or import descent from src/descent.ts. The JSON report uses declaration order for patches and seams. The basis describes all global sections without a prescribed seed. Each step enforces another seam and solves for the remaining coordinates after moving the fixed patch contribution to the right side. Steps are partial systems of equations. The full diagram alone includes all triple checks.

- A solution plus the span of freedom gives every extension. A patch is forced when every freedom vector vanishes there. A displayed free value is one choice.
- For a failed extension, the detector row annihilates the reduced matrix but gives a nonzero pairing with its right side. No solution can exist. The reduced field is a C1 complex with that right side as probe.
- The reflected loop fixes the horizontal vector. Its vertical component changes sign. The tensor square example uses the row-major matrix of diag(1,−1) ⊗ diag(1,−1), so both off-diagonal components change sign. The four coordinates have this interpretation by construction.

## Syntax and limits

Use distinct capital letters in ascending order within labels, declaring faces before cofaces. Separate maps with |, matrix rows with semicolons and columns with commas. All matrices for a cell have the same positive row count, which determines its dimension. Use rational literals and at most twelve total coordinates in each degree. Include at least one seam and one final seed. C1 literal limits also apply to the reduced right side. The laboratory exports concrete Lean frame and square checks. The seed solver and translation from geometry are outside that certificate.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
