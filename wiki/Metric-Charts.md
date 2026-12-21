# Metric-compatible symbolic geometry

[Open the Einstein workshop](https://nemonesciat.github.io/Tensor-Space/metric-084.html#metricEinstein) · [Coordinate connections](Connections.md) · [Numerical frames](Frames.md)

## Give TensorScript a metric

```metric
metricChart Cosmos(t,x,y,z)
g = metric(Cosmos; -1,0,0,0, 0,t^2,0,0, 0,0,t^2,0, 0,0,0,t^2)
G = einstein(g)
prove divergence(G) = zero
```

Run `node src/cli.mjs metric examples/metric-chart-1.tsr`. The four lines declare a coordinate chart, its row-major metric, the target and the requested check. Use `Ric = ricci(g)` followed by `prove divergence(Ric) = zero` to test the uncorrected Ricci tensor. A nonzero result sets exit status 1. The chart report always includes both tensors. Use `ir` for replayable JSON.

The example has line element −dt² + t²(dx² + dy² + dz²). Its determinant is −t⁶. Choose t > 0 for the expanding branch. The algebra is valid wherever t ≠ 0. No matter content or field equation is assumed.

## How the calculation works

1. Form the determinant and adjugate. The inverse is valid on the open set where the determinant is nonzero.
2. Build the torsion-free Levi-Civita connection Γᵃᵢⱼ = ½ gᵃᵇ(∂ᵢgᵦⱼ + ∂ⱼgᵦᵢ − ∂ᵦgᵢⱼ). Verify all components of ∇g independently.
3. Form Rᵃᵦᵢⱼ using ∂ᵢΓⱼ − ∂ⱼΓᵢ + [Γᵢ,Γⱼ]. Contract slots one and three for Ricci. Trace with the inverse metric for the scalar S.
4. Construct Gᵢⱼ = Ricᵢⱼ − ½ S gᵢⱼ. Raise the first slot of the selected tensor T.
5. Sum ∂ᵢTⁱⱼ + Γⁱᵢₖ Tᵏⱼ − Γᵏᵢⱼ Tⁱₖ. Separately compare div Ric with ½ dS. TensorScript computes both sides directly without substituting the contracted Bianchi identity.

For the expanding example S = 6/t² and the covariant Einstein tensor is diagonal with entries 3/t², −1, −1, −1. The time component gives 6/t³ − 9/t³ + 3/t³ = 0. Ricci alone gives −6/t³, precisely half the derivative of S. The three spatial components vanish.

## Explore different geometries

| File | What to inspect |
| --- | --- |
| metric-chart-1.tsr | Switch between G and Ric. At t = 2 the three Einstein terms are 3/4, −9/8 and 3/8. |
| metric-chart-2.tsr | An off-diagonal metric from dx² + x⁴dy² + (dz + dy)². Change x⁴ to x². |
| metric-chart-3.tsr | A curved two-dimensional patch has G = 0 even when S varies. |
| metric-chart-4.tsr | Flat space in polar coordinates has nonzero Christoffel symbols. |

## Evidence and limits

The API `metricGeometry(source)` returns symbolic components, the determinant, divergence terms and three checks. `compatible` tests ∇g, `contracted` tests div Ric − ½ dS, and `closed` tests the requested divergence. Passing integer coordinates in [−100,100] as the optional second argument adds exact sample values and rejects singular points. Symbolic checks are independent of samples.

Each intermediate is an integer polynomial divided by a power of twice the determinant. The quotient rule is applied before collecting coefficients. Fractions cancel common integer and coordinate monomial factors for display. Remaining common polynomial factors may be visible. A zero numerator on the regular chart certifies a component identity for this input. It does not prove a theorem about all metrics or supply a Lean certificate.

This four-line dialect accepts two to four distinct coordinates and symmetric integer-polynomial entries. Use explicit multiplication and nonnegative integer powers. Intermediate bounds include total degree 32, 128 monomials, 128-digit coefficients and a product budget. Even the fifth power of the determinant must fit. Resource failures stop the computation. Use numerical frames for trigonometric metrics.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.47.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
