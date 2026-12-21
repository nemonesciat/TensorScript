# Recovering a law from the failure of an identity

[Try the mask experiment](https://nemonesciat.github.io/TensorScript/#mask-study) · [TensorScript program](https://github.com/nemonesciat/TensorScript/blob/main/examples/reconstruction.thm) · [Lean expansion](https://github.com/nemonesciat/TensorScript/blob/main/lean/Reconstruction.lean) · [Lean observation lemmas](https://github.com/nemonesciat/TensorScript/blob/main/lean/Observation.lean)

An observer can recover how two directions fail to commute even when the unperturbed identity happens to hold. Which changes the observer can make matters as much as which outputs they can read.

## An exact perturbation formula

Use the [second Bianchi](Second-Bianchi.md) coordinate expression B, with directions i, j and k fixed and distinct. Let A be an indexed family of connection coefficients in an associative ring. The operators D are additive derivations. Write K(i,j,t) = D(i,D(j,t)) − D(j,D(i,t)). No commutation assumption is made.

Change the three slots independently by u, v and w. The measured difference is

```
Δ(u,v,w) = B(A[i]+u,A[j]+v,A[k]+w) − B(A[i],A[j],A[k])
         = K(j,k,u) + K(k,i,v) + K(i,j,w).
```

The cyclic sum cancels the nonlinear terms by the product rule and Jacobi. Each remaining K is additive, so the unknown background cancels too. This is exact for finite perturbations. It requires no limiting process or ability to reset A to zero.

For example B(A[i]+t,A[j]+t,A[k]+t) minus B(A[i]+t,A[j]+t,A[k]) equals K(i,j,t). Two readings isolate one commutator, even without the baseline. Varying t over an additive generating set determines the operator by additivity. A restricted test set generally determines it only on the subgroup it generates.

## Which experiments suffice?

Fix t. Label the three terms X, Y and Z in their displayed order. A mask adds t to marked slots. For example 110 returns X + Y after baseline subtraction. A design is any subset of the seven nonzero masks. The question is uniform exact recovery over all allowed rings and derivations using only these readings.

**Criterion.** Recovery is possible exactly when the masks span three dimensions modulo two.

**Sufficiency.** A spanning set contains three rows with odd determinant. A three-by-three binary matrix has determinant of absolute value at most two. To see this, border it with ones and replace its entries by 1 minus twice the original entries. Subtract the first row from the other rows. The new determinant has absolute value eight times the old one. The four new rows have length two, so Hadamard's bound gives at most sixteen. An odd determinant is therefore ±1. The inverse has integer entries, usable on any additive group.

**Necessity.** If the rows fail to span modulo two there is a nonzero binary vector annihilated by all of them. It remains to show that such a response can actually arise from derivations.

Take the two-by-two matrices P = E₁₁ and Q = E₁₂ over the binary field. For generators a, b, c in the span of P and Q, use the inner derivations given by commutation with a, b and c. The commutator of two inner derivations is the inner derivation of their bracket. Here [P,Q] = Q. All eight possible triples of response operators occur as zero or commutation with Q in each position. The [witness table](https://nemonesciat.github.io/TensorScript/data/perturbations.json) gives one choice per triple, with 10 meaning P and 01 meaning Q. Test on P to obtain zero or Q. Lean checks the finite calculation on the span of P and Q. The same commutator formula extends it to the full matrix ring. The hidden triple and the zero triple give identical readings for every allowed mask.

## The price of a question

For a fixed common test, three difference readings suffice, even without single-slot experiments. Use

```
a = X + Y       b = X + Z       c = X + Y + Z
X = a + b − c   Y = c − b       Z = c − a
```

Two queries cannot guarantee recovery, even adaptively. On the eight binary witnesses each answer at t = P has only two possibilities. A depth-two tree has at most four leaves. In this worst-case model the minimum is exactly three. If only raw readings with an arbitrary independent constant offset are available, a baseline plus those three readings suffices. A binary offset doubles the eight possibilities and is determined once the triple and any answer are known. Thus four are necessary in that offset model. This last bound assumes an independent nuisance offset.

| Three distinct nonzero masks | Count | Recovery |
| --- | ---: | --- |
| Determinant ±1 | 28 | Universal integer decoder |
| Determinant 0 | 6 | Even integer responses can coincide |
| Determinant ±2 | 1 | The three pair masks |

The table counts unordered designs. The pair masks give X+Y, X+Z, Y+Z. They determine twice each response. Two triples agree exactly when they differ by a common shift t with t+t = 0. This follows by subtracting the readings and is checked in Lean. Over the integers the triple is unique. In characteristic two a whole diagonal can disappear. Replacing one pair question by 111 repairs this loss.

## What remains invisible?

The measurements determine commutators on tested inputs. They do not determine the original derivations. For instance simultaneously replacing every D by its negative preserves all pairwise commutators. A further observation such as squaring the answer can also erase sign. The program uses equality transport through square to show what survives, without assuming the operation has an inverse.

The raw expression here retains the coordinate formula when derivatives fail to commute. A geometric formula in a noncoordinate frame must account for bracket corrections. This is an identification experiment, not a failure of the geometric Bianchi identity.

## Replay and proof costs

```sh
node src/cli.mjs theorem examples/reconstruction.thm
node src/cli.mjs theorem-lean examples/reconstruction.thm > Replay.lean
lean Replay.lean
lean lean/Observation.lean
```

The [proof report](https://nemonesciat.github.io/TensorScript/data/reconstruction.json) records the indexed calculation. Replacing unfold with normalize in openDelta leaves the equation unchanged. The largest step for the perturb target grows from 48 to 492 signed occurrences, and its dependency total from 84 to 572. The optimized step compares the two additive sides after one exact unfolding. Full normalization expands every curvature product. These are script costs, not an optimality theorem.

Lean checks the perturbation, isolation and pair equations, the additive decoder and ambiguity, and the two-bit operator witnesses. The rank criterion and adaptive lower bounds are arguments above. Automated tests separately enumerate all 35 triples and 128 mask families. The .thm translation itself is not formally verified.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
