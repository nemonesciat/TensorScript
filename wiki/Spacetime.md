# Spacetime · light cones and geodesics

[Open the laboratory](https://nemonesciat.github.io/Tensor-Space/spacetime-085.html#spacetime). Choose Deflection and compare with Flat. At fixed initial radius and direction, raising mass can bring the ray to the chart cutoff. Switch the cone coordinates while paused. The orbit stays fixed.

```spacetime
spacetime Deflection
F = 1-2*M/r
mass = 1
launch = light(12,150)
trace = geodesic(42,1000)
```

Run `tsr spacetime examples/spacetime-1.tsr`. The JSON includes symbolic expressions, samples, stop reason and maximum absolute energy residual. The math IR stores the plan and symbolic results for replay. Numerical samples are regenerated.

## Metric and symbolic rules

In units G = c = 1, use signature −+++ and areal radius r. The line element is −F dt² + dr²/F + r²(dθ² + sin²θ dφ²). Use r, M, integers, explicit multiplication, division, integer powers from −12 to 12, sin, cos and exp. M is constant under differentiation. For arbitrary twice differentiable functions use the formal variant.

```spacetime
spacetime Formal
F = 1+a(r)
derive curvature
```

The chain and quotient rules give F′ and F″. In this family the mixed Einstein tensor is diag(A,A,B,B) with A = (rF′ + F − 1)/r² and B = F′/r + F″/2. Scalar curvature is −2(A+B). The radial divergence reduces to A′ + 2(A−B)/r. The other components vanish by symmetry. These formulas assume a regular chart and retain the original domain restrictions after cancellation. Bounded exact polynomial collection treats function calls as atoms. A failed zero reduction is inconclusive. Schwarzschild has A = B = 0 even though the curvature invariant K = F″² + 4(F′/r)² + 4((1−F)/r²)² equals 48M²/r⁶.

## Launch and transport

- `mass` sets M from 0 to 3. `light(radius,angle)` launches with unit local energy. `massive(radius,angle,speed)` takes a local speed from 0 to 0.999. Use radius 0.1 to 40 and degrees 0 to 180 from outward radial in a static orthonormal frame.
- `geodesic(duration,steps)` uses 0.1 to 240 affine units for light or proper time for matter and 40 to 3000 fixed RK4 steps. In the equatorial plane, E = F dt/dλ, L = r² dφ/dλ and (dr/dλ)² + F(ε + L²/r²) = E². ε is zero for light and one for matter. The solver uses the second-order radial equation through turning points.
- Tracing stops at sampled F ≤ 0.002, radial bounds, excessive radial steps, numerical failure or large energy drift. This is a numerical guard. Narrow features can be missed. Refine the step count to compare results. A cutoff does not establish an event horizon.
- Cones show future radial null directions (dr, dt) = (±F, 1) in the static region. For dT = dt + (1/F − 1)dr the directions become (−1, 1) and (F, 2−F). This extends the cone diagram through the Schwarzschild horizon. The orbit integration remains in static coordinates. Polar plots use coordinate radius and angle, so lengths on screen are not proper distances.

For the Schwarzschild equations see [NYU general relativity notes](https://cosmo.nyu.edu/yacine/teaching/GR_2019/lectures/lecture20.pdf).

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.45.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
