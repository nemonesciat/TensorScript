# Additive maps and rank–nullity

A linear map A from V to W can lose information. The vectors it sends to zero form its kernel. The outputs it can reach form its image. For finite-dimensional V, their dimensions add up to the dimension of V.

## State the theorem without choosing dimensions

Save as rank.law.

```tsr
domain Rat
space V
space W
symbol A : V -> W
prove rank(A) + nullity(A) = dim(V)
```

The two occurrences of A must refer to the same map. V must be its source, even when a particular sample has equally many rows and columns. This form is a theorem request in a .law file. It does not introduce rank or nullity as general scalar functions in a .tsr expression.

The symbolic trace uses two facts.

1. Two vectors have the same image exactly when they differ by a vector in the kernel. The induced map from V / ker A to the image is a linear isomorphism. Replace rank(A) by dim(V / ker A).
2. The dimension of a quotient plus the dimension of the subspace equals the dimension of the original space. Apply this with the subspace ker A.

The [Lean development](https://github.com/nemonesciat/TensorScript/blob/main/lean/mathlib/RankNullity.lean) proves this over a division ring with only the source finite-dimensional. The generated law uses a field and Mathlib linear maps. The Rat header selects rational numerical examples. Neither general proof assumes a particular matrix size, injectivity, surjectivity or a chosen basis.

## Try a concrete map

Save as sample.tsr.

```text
domain Rat
space V = 3
space W = 2
A : V -> W = matrix(1/2,1,3,1,2,6)
```

The second row is twice the first. Every column lies on the line through (1/2, 1). Two independent vectors in the kernel are (−2, 1, 0) and (−6, 0, 1). The output reports rank 1 and nullity 2, adding to 3.

```sh
node src/cli.mjs map-law rank.law sample.tsr
node src/cli.mjs map-law rank.law > trace.json
node src/cli.mjs replay-law rank.law trace.json
node src/cli.mjs map-law-lean rank.law trace.json > General.lean
node src/cli.mjs linear-certificate sample.tsr A > matrix.json
node src/cli.mjs replay-linear sample.tsr matrix.json
node src/cli.mjs rank-lean sample.tsr matrix.json > Instance.lean
```

The first command returns symbolic.ranks for the theorem steps and exact.ranks for the sample. Each numerical record includes a [linear certificate](Linear-Certificates.md). For a derived map, use the specialized exact.source with its matching certificate. Replay requires the exact source text.

The concrete Lean proof checks A = YR, RJ = I and LY = I from the rational entries. Here R is the nonzero block of reduced rows, J selects pivot coordinates, Y contains the pivot columns of A and L takes the corresponding rows of the row transformation. The first inverse equation makes R surjective. The second makes Y injective. Thus the image has the dimension of the intermediate space. Rank–nullity gives the kernel dimension. This also works when the intermediate space has dimension zero.

## What changes when maps can be added?

The [additive example](https://github.com/nemonesciat/TensorScript/blob/main/examples/conformance/additive.law) expands f((A − B)(x + y)) into four signed pairings. Both expressions give 37 on the [sample](https://github.com/nemonesciat/TensorScript/blob/main/examples/conformance/additive-input.tsr). The [complement example](https://github.com/nemonesciat/TensorScript/blob/main/examples/conformance/complement.law) starts from LP = I. For Q = PL and C = I − Q, it proves C² = C, QC = CQ = 0 and C + Q = I. These are complementary projections. No inner product or orthogonality is assumed.

```sh
node src/cli.mjs map-law examples/conformance/additive.law examples/conformance/additive-input.tsr
node src/cli.mjs map-law examples/conformance/complement.law examples/conformance/complement-input.tsr
```

Use add and sub on values with identical ordered slots. A right-hand zero in a proof inherits the type of the left side. TensorScript distributes over sums, keeps path order, cancels adjacent declared inverses and collects signed occurrences. AB and BA remain distinct. The trace records the original words, cancellation steps and residual coefficients. An open residual means the implemented rules did not close the equality.

The additive-law/1 format uses deterministic replay of the full signed expansion. The older map-law/1 format still accepts alternative cancellation orders for composition-only proofs. Additive expansion is bounded to 512 occurrences per node, 128 factors per path and a shared work budget. Concrete samples retain the [exact language limits](Linear-Algebra.md).

## Check the generated files

Run from a checkout with Node 24, Elan and the pinned Lean 4.24.0 toolchain. The first cache download can take time. These commands assume the files above are in the repository root.

```sh
cd lean/mathlib
lake exe cache get Mathlib.LinearAlgebra.FiniteDimensional.Lemmas Mathlib.LinearAlgebra.Matrix.ToLin Mathlib.LinearAlgebra.Dimension.Constructions Mathlib.Tactic.Abel
lake env lean RankNullity.lean
lake env lean ../../General.lean
lake env lean ../../Instance.lean
```

The map-law-lean exporter translates the original expressions into Lean. It does not assume the symbolic normal form is correct. The rank-lean exporter validates the rational witness before writing its theorem. Check each file with Lean before treating it as certified. The translation and elimination implementations remain outside the proof. Very large expressions can exceed resource limits. Composition-only laws and the linear-lean component exporter continue to use standard Lean.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
