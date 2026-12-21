# Four calculations and the evidence they give

## 1. Evaluation commutes with pullback

Let V and W be finite free modules over the integers. The dual of V consists of linear maps from V to the integers. Given A from V to W and a functional f on W, define the pulled functional by composing f with A. Evaluation gives

$$
(A^*f)(x) = f(Ax) = \sum_i f_i\sum_j A^i{}_j x^j
= \sum_j\left(\sum_i f_i A^i{}_j\right)x^j .
$$

The sums are finite, so regrouping them is valid. This proves the equality for all such inputs. The [first program](Home.md) checks one instance and lets you inspect the intermediate arrays. No inner product was chosen. A vector and a functional of the same length still have different types.

**Try it.** Change the type of f from W* to V* and supply two entries. The call to pull should fail because f must accept outputs of A.

## 2. A contraction and a dimension formula

In [dimension.tsr](https://github.com/nemonesciat/TensorScript/blob/main/examples/dimension.tsr), subtract the exchange of two factors from the identity on a tensor square.

$$
R^{ij}{}_{kl}=\delta^i_k\delta^j_l-\delta^i_l\delta^j_k,
\qquad \sum_i R^{ij}{}_{il}=(n-1)\delta^j_l .
$$

The first summand contributes n copies of the identity. The second contributes one. Taking the remaining trace gives n(n−1). This is the trace of the **unnormalized** operator. Squaring it gives twice the operator. Over the integers division by two is not generally available.

Run the [dimension sweep](Commands.md#sweep). The eight computations illustrate the formula. The preceding contraction explains why the dimension appears. A separate [Lean source](https://github.com/nemonesciat/TensorScript/blob/main/lean/alternation.lean) records a formal argument.

## 3. Why Jacobi cancels

In the associative algebra of endomorphisms, define [A,B] = AB − BA. Expand the three cyclic terms.

| Term | Positive words | Negative words |
| --- | --- | --- |
| [A,[B,C]] | ABC, CBA | ACB, BCA |
| [B,[C,A]] | BCA, ACB | BAC, CAB |
| [C,[A,B]] | CAB, BAC | CBA, ABC |

Every word occurs with each sign. Associativity permits forgetting parentheses. Exchanging letters would change the calculation. This is the distinction between a symbolic identity and a zero computed on three particular matrices.

Run [the formal program](Definitions.md) with derive. In the visual [Jacobi workshop](https://nemonesciat.github.io/Tensor-Space/#jacobi), a closed triangle at one probe illustrates the conclusion. The word cancellation accounts for all probes. The [Lean development](https://github.com/nemonesciat/TensorScript/blob/main/lean/jacobi.lean) is another artifact with its own hypotheses.

## 4. From alternating forms to circulation

For an oriented Euclidean three-dimensional chart let α be the one-form obtained by lowering F = (−y,x,xy). Then

$$
d\alpha=2\,dx\wedge dy + y\,dx\wedge dz + x\,dy\wedge dz .
$$

The order matters. The Hodge star sends dx∧dz to −dy, so raising the dual gives curl F = (x,−y,2). In this orientation the compiler can check both that equality and d²α = 0 by polynomial arithmetic.

On z = b(x²+y²), substitution gives dz = 2bx dx + 2by dy. The coefficient of the pulled-back two-form is 2 + 2b(y²−x²). On the square [−1,1]² the last two terms cancel by exchanging x and y. The integral is 8. Each interior edge of a triangulation occurs with both orientations. Adding oriented boundaries therefore leaves the outer loop.

[Run the chart](Charts.md) and [reshape the surface](https://nemonesciat.github.io/Tensor-Space/stokes-059.html#stokes). Compare the two numerical estimates with 8. The computation illustrates the smooth Stokes theorem on this patch. It does not prove the general theorem. Changing the boundary can change both integrals.

## Where geometry enters

A coordinate derivative of vector components alone does not transform tensorially under nonlinear coordinate changes. The connection corrects for the variation of the basis. For example, on the plane in polar coordinates, the function r² has ordinary angular second derivative zero, but its covariant angular Hessian entry is 2r². The inverse metric weights that entry by 1/r². Adding the radial contribution yields 4 away from the coordinate singularity.

Compare [metric-overlap.tsr](https://github.com/nemonesciat/TensorScript/blob/main/examples/metric-overlap.tsr) and the [frame operators](Frames.md). A nonzero connection need not mean nonzero curvature.

## Ricci flow with surgery

Run the [round model example](https://github.com/nemonesciat/TensorScript/blob/main/examples/ricci-flow.tsr) from the repository root.

```sh
node --experimental-strip-types src/cli.mjs geometry examples/ricci-flow.tsr
```

Ricci flow evolves the metric by $\partial_t g=-2\operatorname{Ric}(g)$. Compare two three-dimensional spaces with initial squared radius 6.

| Space | Squared radius | Initial eigenvalues of the Ricci endomorphism |
| --- | --- | --- |
| Round cylinder $S^2\times\mathbb R$ | $6-2t$ | $1/6,1/6,0$ |
| Round $S^3$ | $6-4t$ | $1/3,1/3,1/3$ |

For a unit round $m$-sphere with metric $h$, the covariant Ricci tensor of $a h$ is $(m-1)h$ for any positive constant $a$. Thus $a'=-2(m-1)$. The cylinder has a flat axial factor that stays fixed. These formulas hold while the squared radius is positive.

The script computes curvature from each initial metric at one regular chart point. Since both metrics are affine in time, subtracting the snapshots at times 1 and 0 gives the exact time derivative in these coordinates. Inspect `neckResidual` and `sphereResidual` for the floating-point error in the flow equation. Change the first diagonal coefficient of `next` from 2 to 3 and the first residual entry becomes 1. For a general time-dependent metric this subtraction would only give an average velocity.

### Proof outline for the Poincaré case

1. Begin with a closed simply connected three-manifold and a smooth metric. Evolve until continuation requires singularity analysis. The round cylinder models a rescaled neck. A sampled cross-section cannot establish noncollapsing or the canonical neighborhood estimates.
2. Use [Perelman's surgery construction](https://arxiv.org/abs/math/0303109) to control where to cut along two-spheres, attach caps and continue. Record the topology of every split and discarded component. The cylinder example itself has no surgery.
3. Invoke [finite extinction](https://arxiv.org/abs/math/0307245) under its hypotheses, which include this case. Extinction does not hold for every closed three-manifold.
4. Read the surgery history backwards. The resulting connected sum has spherical space forms and sphere-times-circle factors in the oriented case. The fundamental group is a free product, so simple connectivity excludes every nontrivial factor group. This leaves the three-sphere.

The script checks local models numerically. The global analysis and topology in this outline require separate proofs. A formal version would need checked declarations for these steps and a verified correspondence with the definitions used here.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.43.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
