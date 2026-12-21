# First Bianchi from one geometric assumption

[TensorScript source](https://github.com/nemonesciat/TensorScript/blob/main/examples/connection-1.tsr) · [Standalone Lean proof](https://github.com/nemonesciat/TensorScript/blob/main/lean/FirstBianchi.lean) · [Twelve terms as JSON](https://nemonesciat.github.io/TensorScript/data/first-bianchi.json) · [Tensor Space](https://nemonesciat.github.io/Tensor-Space/)

Why do three curvature measurements cancel? In a coordinate frame, torsion freedom makes two slots of the connection interchangeable. The same interchange explains six cancellations. Three involve derivatives and three involve products.

## State the theorem

```text
abstract V
connection A : V over V
assume torsionFree(A)
Rbcd = curvature(A,^a,_b,_c,_d)
Rcdb = curvature(A,^a,_c,_d,_b)
Rdbc = curvature(A,^a,_d,_b,_c)
prove Rbcd + Rcdb + Rdbc = zero
```

Here A(a,b,c) is the component along direction a of the covariant derivative of basis vector b in direction c. It is a function of the chart point. The hypothesis means A(a,b,c) = A(a,c,b) throughout the chart. The theorem needs no metric, no commutation of mixed partials and no assumption about curvature itself.

## Follow one pair

Write D(c) for differentiation in direction c. Suppress the chart point. TensorScript expands the first row as

```
  D(c) A(a,b,d)                   [Rbcd.1]
- D(d) A(a,b,c)                   [Rbcd.2]
+ sum_m A(a,m,c) A(m,b,d)         [Rbcd.3]
- sum_m A(a,m,d) A(m,b,c)         [Rbcd.4]
```

The second term of the last row is −D(c) A(a,d,b). The functions inside D(c) agree by torsion freedom. Applying the same operator to equal functions gives equal results. This cancels the first term above. The same swap in the second factor of the product works separately for every m.

| Positive term | Negative partner | Lean lemma |
| --- | --- | --- |
| Rbcd.1 | Rdbc.2 | partialSym |
| Rbcd.3 | Rdbc.4 | productSym |
| Rcdb.1 | Rbcd.2 | partialSym |
| Rcdb.3 | Rbcd.4 | productSym |
| Rdbc.1 | Rcdb.2 | partialSym |
| Rdbc.3 | Rcdb.4 | productSym |

## Reuse the argument

The [Lean library](https://github.com/nemonesciat/TensorScript/blob/main/lean/Bianchi.lean) gives a shorter proof as well. Combine the positive derivative and positive product into F(b,c,d). By `blockSym`, F is unchanged on swapping b and d. By `splitCurvature`, curvature is F(b,c,d) − F(b,d,c). The lemma `cyclicDifference` proves that the cyclic sum vanishes for **any** F with that outer symmetry. It can be reused independently of connections.

Lean quantifies over a commutative coefficient ring, an index type, a point type, a list of contraction indices and operators on scalar fields. For ordinary coordinate curvature choose a list enumerating the basis once and genuine partial derivatives. The algebra works even for arbitrary operators on fields. This is a full proof of the coordinate formula. It does not construct a manifold or establish the formula from a manifold library.

## Why symmetry at one point fails

In three coordinates numbered 0, 1, 2, set A(0,0,2) equal to coordinate 1 and all other components to zero. At the origin all coefficients vanish. Their derivatives need not vanish. The cyclic sum for (a,b,c,d) = (0,0,1,2) is **1**. Lean checks this example with forward differences, which agree with the derivatives of these linear functions. See `Boundary.symmetricAtOrigin` and `Boundary.cyclicAtOrigin`.

## Verify independently

Use Node 24 and Lean 4.24.0. From the checkout, run

```sh
npm ci
node src/cli.mjs bianchi examples/connection-1.tsr
node src/cli.mjs bianchi-lean examples/connection-1.tsr > Check.lean
lean Check.lean
```

With just Lean and its standard library, run `lean lean/FirstBianchi.lean` on the saved standalone artifact. Compare the embedded source with the program above. The two printed axiom reports use only propext, Classical.choice and Quot.sound.

Lean renders the restricted three-row statement back to the normalized source, verifies the actual twelve-term expansion by definitional equality, proves each pairing and replays the cancellation. The final theorem is `TensorScript.Bianchi.Exported.checked`. The general theorem `TensorScript.Bianchi.firstBianchi` also proves the result by the shorter argument.

The dedicated exporter accepts this exact layout with consistent renaming of indices and row names. It preserves A and V and reserves m0 for contraction. It does not certify the full parser or other programs accepted by [abstract-lean](Commands.md). Tensor Space can use the JSON term IDs to highlight partners. An edited program requires a fresh check.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
