# Automatic covariant differentiation

[Open the connection workshop](https://nemonesciat.github.io/Tensor-Space/connection-083.html#connection) · [Abstract index rules](Bianchi.md)

## Start with a connection

```abstract
abstract V
connection A : V over V
assume torsionFree(A)
Rbcd = curvature(A,^a,_b,_c,_d)
Rcdb = curvature(A,^a,_c,_d,_b)
Rdbc = curvature(A,^a,_d,_b,_c)
prove Rbcd + Rcdb + Rdbc = zero
```

A is a connection in a coordinate frame. For `connection A : W over V`, the indices in A[^p,_q,_i] refer to the output fibre, input fibre and base direction. TensorScript appends derivative indices. Thus dA[^p,_q,_k,_j] means ∂ⱼ Aᵖ_qk. These are coordinate coefficients. They have no independent tensor transformation law in this language.

The curvature convention is Fⱼₖ = ∂ⱼ Aₖ − ∂ₖ Aⱼ + Aⱼ Aₖ − Aₖ Aⱼ. With W = V and vanishing torsion the connection is symmetric in slots two and three. This symmetry and its first partial derivative cancel all twelve signed terms of the first Bianchi sum. The cyclic identity itself is absent from the premises.

## Follow a derivative

- `covariant(A,_i,T[^a,_b])` generates the partial derivative, plus Aᵃ_ri Tʳ_b, minus Aʳ_bi Tᵃ_r. Products of up to five explicit fields use the product rule. A scalar is written as f[]. Each tensor slot must use the connection's fibre space. A lower slot uses the dual action. Internal corrections cancel on paired indices.
- `exterior(A,_i,curvature(A,^p,_q,_j,_k))` supplies **one cyclic summand** ∂ᵢ Fⱼₖ + [Aᵢ,Fⱼₖ]. Sum all three rotations to obtain the exterior covariant derivative in the coordinate frame. No base connection is needed.
- `covariant(A,_i,curvature(A,^p,_q,_j,_k))` differentiates all four slots with one tangent connection. It includes the two lower base corrections. This requires W = V.
- `assume commuting(A)` allows the two partial derivative slots of ddA to swap. It says nothing about commuting covariant derivatives. `assume torsionFree(A)` supplies symmetry of a tangent connection and its coordinate derivatives.

## Four experiments

Run `node src/cli.mjs abstract examples/connection-1.tsr` and change the number from 1 to 4. The trace includes the generated abstract program, derivative stages and exact residual. Use `ir` for replayable JSON.

| Experiment | Before reduction | Change | Surviving products |
| --- | ---: | --- | ---: |
| First Bianchi | 12 signed terms | Drop torsion freedom | 12 |
| Exterior Bianchi | 42 signed terms | Drop commuting partials | 6 |
| Full tangent derivative | 66 signed terms | Drop torsion freedom | 24 |
| Dual pairing | Four derivative terms | Omit w times the partial of v on the comparison side | 1 |

Select a contribution, then advance through its product and slot corrections. Compare the last two slots of the full tangent derivative with the exterior experiment. The projection helps track the cyclic sum. The exact coefficient table decides closure. Removing a premise can leave an open residual without establishing a geometric counterexample.

## What Lean checks

```sh
node src/cli.mjs abstract-lean examples/connection-2.tsr > Cancellation.lean
lean Cancellation.lean
```

Use Lean 4.24.0. The exporter gives each normalized product an integer variable, records the needed linear relations as hypotheses and asks omega to prove their implication. Comments identify products and expanded lines. This conditional result concerns integer linear cancellation. It does not certify coordinate geometry, derivative generation, dummy renaming or TensorScript itself. Run Lean separately on each edited file. An open residual cannot be exported.

## Scope

One connection per abstract program. The current operators handle one derivative of an explicit product or of generated curvature. The user specifies cyclic permutations and the goal. Derivative notation is local to the chosen frame. There is no implicit metric, automatic index raising, general nested derivative syntax or coordinate-change proof. [Abstract reduction limits](Bianchi.md) apply after expansion.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.42.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
