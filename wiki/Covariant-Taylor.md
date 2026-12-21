# Covariant Taylor expansions along a path

[Open the laboratory](https://nemonesciat.github.io/Tensor-Space/covariant-089.html#covariantTaylor). The first route follows a latitude on the unit sphere. At the endpoint, compare the returned vector with its starting direction. The second route joins the same points. Change the order and observe which differences persist.

```covariantTaylor
covariantTaylor Latitude(x,y)
metric = 1; 0; sin(x)^2
path = pi/3; t
slots = u
field = 1; 0
range = 3.141592653589793
order = 4
steps = 96
detour = 0.45
```

Run `tsr covariant-taylor examples/covariant-taylor-1.tsr`. The CLI returns the Taylor coefficients, sampled values, transport matrices, metric drift and errors. The math IR stores the replay plan.

Use the [Geodesic Neighborhood Laboratory](Geodesic-Neighborhoods.md) to compare directions from one point.

## Reading the program

- Declare two coordinates. The metric line lists g₁₁, g₁₂, g₂₂. The solver requires a positive definite metric at integration samples.
- The path gives the two coordinates as functions of t from 0 to range. Use a positive range up to 20. The parameter need not be arc length. The optional detour adds 4b s(1−s) to coordinate one with s = t/range and b between −2 and 2. Zero disables the comparison.
- Use scalar or one to four slot letters. Each u is an upper index and d a lower index. Separate row-major component formulas by semicolons. For instance ud is an endomorphism. Use explicit multiplication, division, integer powers (up to ±16 for path and metric), sin, cos, exp and pi.
- Choose order 0–6 and 8–512 RK4 steps. Reduce the interval and refine steps near chart boundaries. Avoid crossing poles. A sampled check can miss a singularity.

## Comparing values

Let P(t) transport vectors from the start to the current point. The differential equation is P′ = −A P with Aⁱⱼ = Γⁱₖⱼ γ′ᵏ. To return a field value, apply P⁻¹ to each upper slot and Pᵀ to each lower slot. All reported norms use the starting metric and its dual on the appropriate slots.

The polynomial approximates the returned tensor. Its coefficient of tᵏ is (Dₜᵏ T)(0)/k!, where Dₜ differentiates along the curve. Each upper slot contributes A and each lower slot contributes −Aᵀ. Truncated power series propagate the coordinate and metric derivatives. This includes path acceleration for a nongeodesic. It is a one-variable expansion along the specified curve.

The coordinate baseline expands the raw components and then returns that approximation by transport before measuring its error. Either approximation may perform better. The endpoint route gap compares the two numerically returned field values, independent of Taylor order. At intermediate times the two routes can sample different points.

## Experiments

On the sphere x is colatitude and y longitude in radians. At x = π/3 the returned coordinate vector (1,0) has orthonormal components (cos(t/2), sin(t/2)). Its coordinate expansion before transport is constant. The meridian example reverses the lesson. Components vary but the field is parallel. The metric example tests Dₜg = 0. Try the hyperbolic covector and polar identity to compare slot types.

All transport residuals are numerical and include integration and rounding error. Metric drift measures departure from Pᵀg(t)P = g(0). It is not a bound on the Taylor remainder. See the [Local Geometry Inspector](Inspector.md) for two-variable fixed-frame slices.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
