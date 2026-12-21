# Geodesic neighborhoods · what can one point tell us?

[Open the laboratory](https://nemonesciat.github.io/Tensor-Space/geodesic-090.html#neighborhood). Start on the unit sphere and seek the first focus. Then compare the plane, quartic and hidden examples at the origin. All three have K = 0 there. The quartic first differs from the plane in the fifth-degree separation term. The hidden example agrees through degree seven yet departs from flatness away from the center.

```neighborhood
neighborhood Quartic(x,y)
metric = 1+y^4; 0; 1
center = 0,0
radius = 1.5
rays = 32
steps = 48
order = 5
```

Run `tsr neighborhood examples/neighborhood-4.tsr`. The returned fan stores signed angular separation J, positions, Gaussian curvature, candidate first focus and the center series along each ray. Circle lengths and maximum absolute separation errors use the angular samples. The math IR stores the plan for replay.

## Settings

- `metric` takes sphere, disk or three semicolon-separated formulas g₁₁, g₁₂, g₂₂ in two coordinates. Use explicit multiplication, integer powers up to ±16, sin, cos, exp and pi. Each component has a 160-character limit. Use a positive definite metric on one regular chart.
- `center` gives longitude and latitude in radians on the sphere, interior coordinates in the unit Poincaré disk, or chart coordinates otherwise. Sphere output points use ambient Cartesian coordinates.
- `radius` is the maximum unit-speed path length, 0.001 to 6. Use 8–96 rays and 12–128 radial steps. Order 1–7 truncates by degree in distance.
- The sphere and disk use exact space-form formulas evaluated numerically. General metric rays use RK4 with midpoint curvature sampling. Shorten the radius and refine the sampling if the chart fails or results change appreciably.

## Reconstruction

In an orthonormal initial frame let u be the radial unit direction and v the perpendicular. The transverse Jacobi equation is J″ + K J = 0 with J(0) = 0 and J′(0) = 1. In Cartesian normal coordinates the pulled-back metric is u⊗u + (J/r)² v⊗v, with identity at the origin. Its area factor is |J/r|. A zero away from the origin indicates a singular exponential differential.

For a custom metric the center calculation propagates a sixth-order bivariate metric jet. It computes the Gaussian curvature series along each geodesic through degree four, including the change of the coordinate velocity. Series multiplication in the Jacobi equation then gives J through degree seven. The cubic approximation is r − K(p)r³/6. Higher terms use curvature derivatives. The numerical reference independently evaluates the metric away from p. A finite jet cannot determine an arbitrary whole neighborhood.

## Map operations and limits

TypeScript exports in `src/fields/neighborhood.ts` include `exponential(plan,vector)`, `logarithm(plan,target)`, `predict(coefficients,r,order)` and `normalMetric(angle,r,j)`. Vectors use orthonormal coordinates. The sphere log takes the shortest branch and is undefined at the antipode. Chart logs use local Newton shooting and can fail or select another branch. No global injectivity test is implied.

The plotted length integrates |J| over directions. Past a cut point it measures a parametrized wavefront, potentially with multiplicity, and need not equal a distance-sphere circumference. Focus detection on sampled charts can miss zeros. The Taylor residual is a numerical comparison, not a proof of a uniform error bound. See also [covariant Taylor paths](Covariant-Taylor.md).

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.48.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
