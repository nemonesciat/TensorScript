# Predicting the order of gradient updates

[Program](https://github.com/nemonesciat/TensorScript/blob/main/examples/schedule.thm) · [Lean certificate](https://github.com/nemonesciat/TensorScript/blob/main/lean/Schedule.lean) · [ATG experiments](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/tree/main/experiments/03-optimization) · [Research wiki](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/wiki/Arithmetic-and-the-order-of-learning)

## What changes when two examples trade places?

For affine steps w ↦ aw + b and w ↦ cw + d, applying the first and then the second, minus doing the reverse, gives

```
(ca − ac)w + cb − b + d − ad.
```

Even when the linear maps commute, their translations can retain a preference for one order. A norm of a matrix commutator alone cannot decide which order gives lower final loss. The term swap checks the signed difference.

## Predicting a whole pass

Use a common linear update r and write t for the current row's deviation from r. For a centered forcing g and omitted mean m the exact displacement changes by x′ = (r+t)x + g + m. A cheap approximation carries two states

```
z′ = rz + g
u′ = ru + tz.
```

Write e = x − z − u. Then e′ = (r+t)e + tu + m. The contribution tu is the first omitted interaction. In the next approximation v′ = rv + tu, and the corresponding omitted term is tv. Adding this correction does not guarantee monotone improvement. The remaining offset and initial displacement still matter.

TensorScript checks the algebra in an associative ring with ordered multiplication. For rectangular states, use each state as a column of a square matrix padded with zero columns. The left actions preserve that embedding. The examples do not yet use a native rectangular module type.

## Replay

```sh
node src/cli.mjs theorem examples/schedule.thm
node src/cli.mjs theorem-lean examples/schedule.thm > Check.lean
lean Check.lean
```

Lean checks the generated equalities. Whether the resulting score predicts the best order is an empirical question. The ATG companion gives a conditional certificate for a separated winner. No such separation was assumed in the reported tests.

Related work on [Lie-bracket prediction](https://proceedings.mlr.press/v306/sweeney26a.html) and [gradient balancing](https://arxiv.org/abs/2205.10733) precedes this example.

## What changes with the arithmetic frame?

The frameDrift theorem splits disagreement into inherited error, the failure of the linear maps to intertwine, and the fresh rounding discrepancy. Translations are included in m and n. Even when bu = ua and translations match, rounding in two frames can create different local errors. The corrected theorem tracks error feedback with one saved residual. Its direct contribution becomes p − ap in the corrected state.

[Paper XXXIV experiments](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/tree/main/experiments/03-optimization/representation) · [Lean integer witness](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/blob/main/lean/ATG/Orientation.lean)

The formal algebra takes perturbations as inputs. The separate Lean example implements nearest rounding by integer division and proves strict reversal of the preferred order.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
