# Topology · turning a sphere inside out

[Open the laboratory](https://nemonesciat.github.io/Tensor-Space/topology-086.html#eversion). Play the full path. At halfway, switch between the four crossing probes and compare the tangent vectors at the same ambient point.

```topology
topology InsideOut
surface = eversion(0.5)
point = probe(90,24.469800520702194)
v = tangent(1,0.5)
```

Run `tsr topology examples/eversion.tsr`. The CLI returns the current position, tangent basis, oriented unit normal, induced metric, Gram determinant, area ratio, pushed vector, squared norm and ambient dyad. Math IR stores the checked inputs for numerical replay.

## What moves?

- `eversion(time)` runs from 0 to 1. The initial unit sphere ends at the antipodal parametrization. Material coordinates stay fixed throughout.
- `probe(longitude,latitude)` uses degrees in [−180,180] and [−89.9,89.9]. The surface includes the poles. The east and north frame is ambiguous there.
- `tangent(a,b)` takes material east and north components between −10 and 10. The ambient vector is w = aE + bN. Its contravariant tensor square w ⊗ w has entries wᵢwⱼ in Cartesian coordinates. A sign reversal disappears in the square. This is a pushforward by the immersion. Parallel transport uses a different rule.

## Metric and immersion

For the current map X, use E = ∂φ X / cos θ and N = ∂θ X, estimated with centered differences of 0.00001 radians. This frame removes the reference sphere's latitude scale. Its induced metric is the Gram matrix of E and N in Euclidean space. The area ratio is √det g = ‖E × N‖. An immersion requires positive area locally even when distant sheets intersect. A finite sample can miss a singularity. The laboratory supplies numerical evidence only.

For general frame programs see [Frames](Frames.md) and [the Gram example](https://github.com/nemonesciat/TensorScript/blob/main/examples/gram.tsr). Use `gram(Pair,g,u,v)` and `gramdet(g,u,v)`. In indefinite signature an independent pair can span a degenerate plane.

[Inspect the crossing curves and local Jacobian](Neighborhoods.md) in a moving tangent frame.

## Construction

The implementation follows [Adam and Witold Bednorz, Analytic sphere eversion using ruled surfaces](https://arxiv.org/abs/1711.10466), equations 4, 7–8, 12 and 15 and Table 1. It uses n = 2, ω = 2, β = η = 1 and |t| ≤ 1.5, with √α = 0.45ξ. We reverse the schedule, normalize the endpoint radius to one and rescale intermediate expressions to take pole limits. At halfway h = ±1 and four distinct longitudes give one point. This construction keeps the domain S² fixed. It does not change the genus.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.50.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
