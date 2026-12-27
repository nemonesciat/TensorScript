# Mathematical conformance

Start with a law and a separate file of examples. TensorScript checks that each supplied tensor belongs to the declared spaces and satisfies the stated symmetries. It evaluates the example in exact integer or rational arithmetic, then substitutes those same components into the collected polynomials or rational functions. It compares every intermediate component, even when the final result is zero.

[Additive maps and rank–nullity](Rank-Nullity.md) tests signed expansions, complementary projections and general and concrete dimension proofs. To run the Mathlib batch after preparing the cache, set TENSORSCRIPT_MATHLIB=lake and run the conformance tests. LEAN_BIN separately enables the standard Lean checks.

[Dimension-independent conformance](Linear-Certificates.md) checks frame changes and generalized inverses as typed paths, rational specializations and Lean theorems. Matrix certificates add independent checks of rank witnesses and solution sets.

[Linear algebra and basis changes](Linear-Algebra.md) adds four paired examples covering cofactors, kernel vectors, duality, adjoints, solves and trace.

## Try duality in unequal dimensions

Take A from V to W, a vector x in V and a covector f on W. The equation f(Ax) = (A* f)(x) needs no metric. Here V has dimension two and W has dimension three. The [law](https://github.com/nemonesciat/TensorScript/blob/main/examples/conformance/duality.tsr) also compares indexed application with apply and checks tr(AB) = tr(BA). The two traces use different spaces.

From a checkout with Node 24, use the [sample](https://github.com/nemonesciat/TensorScript/blob/main/examples/conformance/duality-input.tsr).

```sh
node src/cli.mjs conform examples/conformance/duality.tsr examples/conformance/duality-input.tsr
node src/cli.mjs polynomial-lean examples/conformance/duality.tsr > Duality.lean
lean Duality.lean
```

The first command compares 42 components. The image of x is (8, −6, −15). Both pairings equal −65 and both traces equal 12.

| Field | Meaning |
| --- | --- |
| components | Number of intermediate and final component comparisons, including inputs |
| claims[].holds | Equality for this particular input |
| claims[].closed | The difference has zero numerator under the stated assumptions |
| claims[].residual | Component polynomials left after cancellation |
| exact.source | Specialized program suitable for the ordinary lean command |
| exact.assertions | [Finite witnesses and counterexamples](Finite-Evidence.md) |

A pair of maps can commute when one is the identity. That gives holds = true while closed = false for a proposed general commutation law. The conform command returns 0 for closed laws, 1 for a nonzero residual and 2 for invalid input or an evaluation error. A nonzero residual does not identify a particular counterexample.

## What Lean checks

The polynomial-lean command expands the original operations into component equations with arbitrary inputs over the declared scalar domain. Swap and nonzero conditions appear as explicit premises. See [integer extension, inverse matrices and metric duality](Scalar-Extension.md). The exported proof attempts use Lean's grind tactic. Check the file with Lean 4.24.0 before treating it as certified. A tactic failure alone cannot refute a theorem. The proof covers the declared finite dimensions. The translation itself remains part of the trusted code.

For a concrete example, save the text in exact.source and run the existing lean command on that file. The [suite](https://github.com/nemonesciat/TensorScript/blob/main/tests/conformance.test.mjs) checks both exports when LEAN_BIN points to Lean. It includes the [Jacobi identity](https://github.com/nemonesciat/TensorScript/blob/main/examples/conformance/jacobi.tsr), a [symmetric and alternating contraction](https://github.com/nemonesciat/TensorScript/blob/main/examples/algebra-1.tsr) a [rank-four contraction](https://github.com/nemonesciat/TensorScript/blob/main/examples/conformance/ricci.tsr) and deliberately false controls. The rank-four example checks the algebraic formula Ric = 2g for the specified expression in dimension three. It requires no symmetry of g and makes no claim that the input defines a physical metric.

```sh
LEAN_BIN=lean node --test tests/conformance.test.mjs
```

## Scope

Use [matching scalar domains](Scalar-Domains.md), typed literals and polynomial operations or guarded rational divisions with unquantified equality claims. Supply one row-major literal per symbol with matching name, space, dimension and variance. The Lean exporter limits expansion to 100 symbolic components and a bounded expression budget. Floating point, valuations, arbitrary dimensions and manifold identities require separate methods. The [roadmap](https://github.com/nemonesciat/TensorScript/blob/main/ROADMAP.md) lists the next checks.

## Cochain identities

[The cohomology lab](Cohomology.md) checks d² = 0 and invariance of the triangle sum under adding a boundary using conformance/cohomology.tsr and cohomology-input.tsr. Concrete frame checks use cohomology-lean.

## Arithmetic modules

[Integer normal forms](Arithmetic-Modules.md) use conformance/intersection.tsr for determinant preservation and map application under the example basis changes. The Lean job checks concrete Smith and Hermite transformations and a rejected edit.

## Synthetic sections

[The section laboratory](Synthetic-Geometry.md) tests agreement of values and slopes under translation in conformance/sections.tsr. The Lean job checks a triangle frame and a rejected mutation.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
