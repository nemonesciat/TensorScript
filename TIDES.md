# Geodesic deviation along a metric field

Use the existing geometry dialect. [Isotropic expansion](examples/metric-isotropic.tsr), [mixed curvature](examples/metric-mixed.tsr) and [Schwarzschild exterior](examples/metric-schwarzschild.tsr) define editable metrics.

```js
import { geometry } from './src/fields/geometry.ts'
import { tidalHistory } from './src/fields/tides.ts'
const field = geometry(source).nodes.find(n => n.name === 'g').field
const frames = tidalHistory(field, [0,0,0,1], 1, 96) // mixed example
```

The numerical API accepts a four-dimensional metric with one negative direction, a timelike velocity, a positive affine interval and 1–256 steps. The velocity sets the clock rate. Each frame includes the parallel orthonormal spatial basis, the point, proper time and an orthogonality diagnostic. Tides and separation maps are ordered full, Weyl, Ricci including scalar.

For tangent v and frame E use Tᵢⱼ = R(Eᵢ,v,Eⱼ,v). Evolve J″ = −TJ from J = I and J′ = 0. The code integrates the reference geodesic and spatial frame at half steps, then uses RK4 on the separation equation. Each part uses the same reference geodesic. Isolating a part is a diagnostic experiment. Only the full map solves the original deviation equation.

This describes infinitesimal separations. Stay within the chart and compare step counts before interpreting results. A small frame drift does not certify accuracy. The mixed example has exact diagonal factors 1+s², 1 and 1−s²/4 for the initial data above. The isotropic example gives cosh(s) in every direction.
