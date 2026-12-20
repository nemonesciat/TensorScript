# Numerical geometry

Run `npm run tsr -- geometry examples/typed-slots.tsr`. The CLI returns a numerical graph with named inputs, source lines, frames, ordered slots, unit labels and row-major values. This dialect has its own command. Integer checks, polynomial identities and Lean exports retain their previous semantics.

```text
frame V(x,y) +
g = metric(V; 2,1,1,3)
A = tensor(V* V*; Pa; 4,1,1,2)
M = raise(A,g,1)
back = lower(M,g,1)
residual = sub(back,A)
trace = contract(M,1,2)
```

A frame declares 2–4 ordered coordinate names and an orientation (+ or −). A V slot is upper and V* is lower. A tensor has up to eight slots and 16,384 components. Declare dependencies before use. Slots are numbered from one. Units are opaque labels checked for equality in addition and subtraction. Use 1 for dimensionless entries. There is no unit conversion. Metrics are symmetric, dimensionless and invertible, with either definite or indefinite signature. Inverse pivots below or equal to 10⁻¹² of the largest input magnitude are rejected.

Raising uses the inverse metric. Lowering uses the metric. Contracting requires two different slots on the same space with opposite variance. The trace above is 2.8. Try contracting A directly to see the diagnostic.

For vectors x and u, `project(x,u,g)` computes the component along u using the metric pairing, preserving the units of x. A null line lies in its own orthogonal complement and gives no unique orthogonal splitting. The evaluator rejects that case and numerically near-null directions. The supplied oblique example gives (5,0) and (−2,4) as complementary pieces.

Every calculation in this dialect uses floating-point numbers. A small residual is numerical evidence at the supplied input.

## The manifold laboratory

Run `npm run tsr -- geometry examples/metric-round.tsr`. The middle group in a metric declaration supplies the chart point. The final group contains row-major functions of the coordinates.

```text
frame Sphere(theta,phi) +
g = metric(Sphere; 1.2,0; 1,0,0,sin(theta)^2)
inv = inverse(g)
Gamma = connection(g)
R = riemann(Gamma)
Ric = contract(R,1,3)
mixed = raise(Ric,g,1)
S = contract(mixed,1,2)
G = einstein(Ric,g,S)
```

The parser supports real literals, pi, parentheses, explicit + − * /, signed integer powers from −16 to 16, sin, cos and exp. Use ASCII minus. Angles use radians. The evaluator propagates first and second derivatives by product and chain rules in floating point. It checks symmetry of the metric and its derivatives at the sample. A sample cannot establish regularity on an entire domain.

The connection is Levi-Civita. The convention is

$$
R^a{}_{bcd}=\partial_c\Gamma^a_{bd}-\partial_d\Gamma^a_{bc}
+\Gamma^a_{ci}\Gamma^i_{bd}-\Gamma^a_{di}\Gamma^i_{bc}.
$$

Connection coefficients have chart-dependent transformation laws and cannot be used as tensor arguments. The Einstein operation evaluates the supplied combination Ric − Sg/2 after checking shapes. It does not prove the inputs came from the same metric. For dimension at least three, `weyl(R)` returns all four slots lowered. The unit sphere has S = 2 and vanishing G in two dimensions. The product of the sphere and a line has G along the line. The Schwarzschild example uses mass one, time last and the exterior r > 2, 0 < theta < pi. The evaluator rejects undefined or numerically singular samples. It does not enforce global chart ranges.

### Coordinate changes and paths

In `metric-overlap.tsr`, J maps polar coordinates to Cartesian ones. The target metric is sampled at the image point when used by pullback, transformConnection and transformRiemann. The target node on its own still displays its declared point. Pullback forms JᵀgJ. The connection transformation adds the coordinate Hessian before applying the inverse Jacobian. Riemann transforms with one inverse and three forward Jacobian factors. Invertibility is tested locally.

The numerical library exports geodesic and parallelLoop from src/fields/manifold.ts. Both integrate parallel transport using fixed-step fourth-order Runge–Kutta. The loop is a coordinate circle in the first two coordinates, starting at its rightmost point. Its radius is a coordinate increment. Check norm drift, compare finer steps and stay in a regular chart. A vector returning rotated provides a sample of holonomy. The interface displays coordinate paths and components. It does not infer a global embedding.
