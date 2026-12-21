# The second Bianchi identity and the cost of a proof

[Next experiment · reconstructing the law](Reconstruction.md) · [Typed program](https://github.com/nemonesciat/TensorScript/blob/main/examples/second-bianchi.thm) · [Lean certificate](https://github.com/nemonesciat/TensorScript/blob/main/lean/SecondBianchi.lean) · [Proof graph](https://nemonesciat.github.io/TensorScript/data/second-bianchi.json) · [Theorem language](Theorem-Language.md)

What happens to the second Bianchi identity if the directions do not commute? Keep the coordinate formula fixed and the terms that survive measure exactly the failure of the derivatives to commute on the connection coefficients.

## The setting

Let x, y and z be connection components along directions i, j and k. They belong to an associative ring, for instance matrix-valued functions on a chart. Write [x,y] = xy − yx. Each D is an additive derivation. Define curvature and the derivative of a curvature component by

```
F(j,k) = D(j,z) − D(k,y) + [y,z]
row(i,j,k) = D(i,F(j,k)) + [x,F(j,k)]
```

Rotate the components together with the directions. The second Bianchi identity in commuting coordinates says that the three rows sum to zero. This is the exterior covariant derivative of curvature. It needs neither a metric nor the torsion-free tangent assumption used in the [first identity](First-Bianchi.md).

## The proof before commutation

Expand one row with the product rule. Group by derivative order.

| Part | Contribution from the first row | Why the cyclic sum cancels |
| --- | --- | --- |
| Two derivatives | D(i,D(j,z)) − D(i,D(k,y)) | Needs a condition on mixed derivatives |
| One derivative | [D(i,y),z] + [y,D(i,z)] + [x,D(j,z) − D(k,y)] | Opposite commutators cancel |
| No derivatives | [x,[y,z]] | Jacobi in an associative ring |

The theorem **defect** combines three instances of split, one linearCycle and one jacobi. No commutation assumption occurs in that proof. With [Dᵢ,Dⱼ]z meaning DᵢDⱼz − DⱼDᵢz, it gives

```
cyclic sum of rows = [Dᵢ,Dⱼ]z + [Dⱼ,Dₖ]x + [Dₖ,Dᵢ]y.
```

The theorem **secondBianchi** adds mixedCycle, the only lemma requiring commuting derivatives. Lean checks both routes through the same typed definitions. The direct proof separately expands all three rows.

## What can an observer detect?

Set x = y = 0 and vary z. The theorem **probe** leaves precisely [Dᵢ,Dⱼ]z. For a fixed triple of distinct directions with independently assignable coefficients, vanishing for every assignment forces all three pairwise commutators to vanish by cyclic rotation. Conversely their vanishing suffices by defect. This equivalence follows from the checked equations. The export names the equations individually.

For instance take Dᵢ(t) = [E₁₂,t], Dⱼ(t) = [E₂₁,t] and Dₖ = 0 on two-by-two integer matrices. With z = E₁₂ the probe reads [diag(1,−1),E₁₂] = 2E₁₂. This example illustrates why dropping commutation is consequential.

This test uses the uncorrected coordinate expression. In a noncoordinate frame, geometric curvature and exterior differentiation include bracket terms. This calculation does not imply that the geometric Bianchi identity fails in such a frame.

## Two proofs, two cost profiles

| Proof of secondBianchi | Largest step | Total signed terms | Lemma uses |
| --- | ---: | ---: | ---: |
| [Direct](https://github.com/nemonesciat/TensorScript/blob/main/examples/second-bianchi-direct.thm) | 42 | 42 | 0 |
| [Modular](https://github.com/nemonesciat/TensorScript/blob/main/examples/second-bianchi.thm) | 28 | 106 | 7 |

A normalization step counts signed monomials before collection. A sum step counts signed additive occurrences in the goal and its applied equations, keeping calls and products opaque. Each dependency is proved once. The separate probe adds no cost to the secondBianchi target. The whole modular file costs 126 occurrences including the probe and its helper.

The largest step shrinks by one third. The modular route spends more overall and provides reusable intermediate results. These are measured costs of two scripts under these rules. They establish neither a minimum nor a general memory or runtime bound.

## Check the results

With Node 24 and Lean 4.24.0 installed, run from the checkout

```sh
npm ci
node src/cli.mjs theorem examples/second-bianchi.thm
node src/cli.mjs theorem-lean examples/second-bianchi.thm > Replay.lean
lean Replay.lean
lean lean/SecondBianchiDirect.lean
```

The [direct certificate](https://github.com/nemonesciat/TensorScript/blob/main/lean/SecondBianchiDirect.lean) and [modular certificate](https://github.com/nemonesciat/TensorScript/blob/main/lean/SecondBianchi.lean) are standalone. Check each separately. They formalize the differential ring identity, with no manifold construction. Lean checks the emitted equations and proofs. The translation from .thm remains a program to inspect and test.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
