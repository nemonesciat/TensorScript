# Three experiments in nested definitions

Run the examples from the TensorScript root. Each assertion checks the supplied integer data. The Lean exporter generates obligations for those instances. To run the external checker, set LEAN_BIN to a Lean 4.24 executable and run `node --test tests/calculus.test.mjs`.

## 1. Follow a term of Jacobi

[Open the script](../examples/nested-jacobi.tsr) or run `node src/cli.mjs debug examples/nested-jacobi.tsr J`. The three cyclic calls share the code for a bracket. Their arguments differ. Follow the first call into the product of the outer matrix with the inner bracket. All three cyclic terms are nonzero, yet their sum is zero. Replace the outermost `add` with `sub` and check which component breaks the equality.

## 2. Keep the factor of two

[Open the script](../examples/einstein.tsr) or run `node src/cli.mjs debug examples/einstein.tsr twoG`. An orthonormal frame has Ricci diagonal (1, 1, 0), as on a unit two-sphere times a line. The inverse metric contracts with Ricci to give scalar curvature 2. The empty slot list in `s[]` multiplies the metric by that scalar. The output is twice the Einstein tensor, with diagonal (0, 0, −2). Keeping the factor of two works even for odd scalar curvature. The metric and Ricci components are supplied at one point. Try changing the first entry of the inverse metric to 2 and observe both assertions.

## 3. Measure a path through a lattice

[Open the script](../examples/lattice-cost.tsr) or run `node src/cli.mjs debug examples/lattice-cost.tsr cost2`. The alternating area form on the two image columns computes a signed determinant. Applying A then B yields determinant 60 and lattice index 60. Valuations at 2, 3 and 5 give (2, 1, 1), the sum of (1, 1, 0) and (1, 0, 1). Swap the columns of A to reverse orientation. The signed determinant changes sign while the costs stay fixed. Zeroing a column makes the image rank deficient and the finite valuation undefined.

## Dual probe

[Open the source](../examples/probe.tsr). A Probe bundles a vector and a dual form. Inspect value to find 4 × 2 − 1 × 3 = 5. Change Probe(x,f) to Probe(f,x) to see why equal dimensions do not suffice. Return to [the language reference](../LANGUAGE.md#named-products) for projection rules.
