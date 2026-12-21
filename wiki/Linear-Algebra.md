# Linear algebra and change of basis

A change of basis changes the numbers printed for a tensor. To check what survives, transport both a vector and a functional, then evaluate their pairing.

## One vector, two coordinate systems

The columns of P give the new basis U in old coordinates V. Thus x = P y. In the new coordinates the vector is y = P⁻¹x and the row of coefficients of f is g = fP.

```text
domain Rat
space U = 2
space V = 2
P : U -> V = matrix(2,1,0,3)
x : V = vector(1,2)
f : V* = covector(3,-1)
y : U = rebase(x,P)
g : U* = rebase(f,P)
before = pair(f,x)
after = pair(g,y)
assert after = before
```

The vector becomes (1/6, 2/3) and the functional becomes (6, 0). Both pairings give 1. Distinct space names help the checker catch a pairing of new and old components.

For A from V to W and Q from Z to W, `rebase(A,P,Q)` returns Q⁻¹AP from U to Z. For an endomorphism use one map P to obtain P⁻¹AP. A covariant form becomes PᵀgP. Higher ranks follow the same rule on every original slot. Give one square basis map per old space to change. Unmentioned slots keep their coordinates. A repeated old space takes the same map in every occurrence. Self-maps are allowed but the type alone then cannot distinguish frames.

## Exact operators

Use an explicit domain and top-level calculations. Calls may nest. The existing limits of 1 through 8 coordinates per space, 40 expanded definitions and bounded symbolic work still apply. Give each symbolic inverse or basis map a guard before use. Either write `assume invertible(P)` or define `d = det(P)` and write `assume nonzero(d)`. Both produce a nonzero determinant premise. Concrete calculations check the determinant automatically. A singular basis fails even for a lower slot.

| Operation | Meaning |
| --- | --- |
| det(A) | Coordinate determinant of a square two-slot array over Int or Rat. For an endomorphism, similarity preserves the determinant. For a covariant form it scales by det(P)². |
| minor(A,2 1,1 3) | Determinant using rows 2, 1 and columns 1, 3 in that order. Indices are one-based and distinct within each list. Rectangular arrays are allowed. |
| adjugate(A) | Transposed signed cofactors, including the empty determinant 1 in dimension one. Reverses and dualizes the slots. Defined at singular matrices. |
| inverse(A) | Adjugate divided by determinant over Rat. |
| solve(A,b) | Unique solution of Ax = b for an invertible square map over Rat. |
| flat(g,x) | Contract the second lower slot of a bilinear form with x over Int or Rat. |
| sharp(g,f) | Apply the inverse form to f over Rat. |
| adjoint(A,g,h) | G⁻¹AᵀH over Rat, with nondegenerate forms on the source and target respectively. The defining equation is G D = AᵀH. Symmetry and positive definiteness are not inferred. |

## Rectangular systems

Save this as system.tsr.

```text
domain Rat
space V = 3
space W = 2
A : V -> W = matrix(0,2,4,1,0,3)
b : W = vector(1,2)
```

Run `node src/cli.mjs linear system.tsr A b`. Omit b for the map alone. Rank is 2 and nullity is 1. Every solution has the form (2, 1/2, 0) + t(−3, −2, 1) for rational t. The report gives one-based pivot columns, an image basis from the original columns, a kernel basis and a row transformation E with EA equal to the reduced matrix. For inconsistent systems its witness w satisfies wA = 0 and wb ≠ 0. Row reduction works over ℚ. It does not solve integer lattice membership.

## Proof certificates

[Replay the row and basis witnesses](Linear-Certificates.md) or derive a projector identity on unsized spaces.

## What has been checked

Run the [conformance suite](Conformance.md) on the [examples](https://github.com/nemonesciat/TensorScript/tree/main/examples/conformance).

```sh
node src/cli.mjs conform examples/conformance/basis.tsr examples/conformance/basis-input.tsr
node src/cli.mjs polynomial-lean examples/conformance/basis.tsr > Basis.lean
lean Basis.lean
```

The basis example checks the pairing and trace for arbitrary components in dimension two. The cofactors example checks A adj(A) = det(A) I in dimension three. The linear example checks solving, the adjoint equation and raising after lowering. The kernel example checks that the signed maximal minors of a 2 × 3 map give a vector annihilated by the map. Its nonzero minor premise ensures that vector is nonzero.

Lean checks expanded component equations at the declared dimensions and the corresponding concrete instances. The row reduction implementation and the translator remain outside these proofs. Symbolic size limits or a failed proof tactic can prevent certification even for valid equations.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
