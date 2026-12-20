# Polynomial charts and forms

The first chart declaration selects exact sparse integer polynomials. Differentiation and assertions act on coefficients. Sampling, quadrature and displayed slopes use floating point. Coordinate order fixes the Euclidean orientation.

## In this chapter

[chart](#chart) · [polynomial](#polynomial) · [scalar](#scalar) · [vector](#vector) · [matrix](#matrix) · [form1](#form1) · [form2](#form2) · [form3](#form3) · [partial](#partial) · [grad](#grad) · [jacobian](#jacobian) · [div](#div) · [curl](#curl) · [hessian](#hessian) · [laplacian](#laplacian) · [flat](#flat) · [sharp](#sharp) · [wedge](#wedge) · [star](#star) · [d](#d) · [assert](#assert) · [surface](#surface) · [stokes](#stokes)

## chart

`chart Cartesian(x,y,z)`

Declare two or three distinct coordinates. A chart name labels the variables. Writing Polar does not install a polar metric. Use the frame language for that calculation.

## polynomial

`x^3 + 2*x*y - z`

Use integer coefficients, parentheses, explicit multiplication and nonnegative integer powers. Unary negation follows exponentiation. Degree and term limits are 32 and 128. Functions such as sin belong to geometry expressions.

## scalar

`scalar(x^2+y^2)`

A single polynomial on the chart, also a zero-form. Its differential is a one-form.

## vector

`vector(-y,x,z)`

One polynomial component per axis. At (1,2,3) this vector is (−2,1,3).

## matrix

`matrix(1+x^2,x*y,x*y,1+y^2)`

Row-major square field on a two-axis chart in this example. Its entries may be differentiated, but it does not change the chart metric.

## form1

`form1(P,Q,R)`

One coefficient polynomial per coordinate differential. Substitute expressions for P,Q,R. Evaluation on a tangent vector sums the coefficients times its components.

## form2

`form2(2,y,x)`

Alternating area coefficients in xy, xz, yz order. In two dimensions supply only the xy coefficient. Reversing a pair changes the sign.

## form3

`form3(1)`

In three dimensions this is the unit oriented volume form dx ∧ dy ∧ dz. There is a single coefficient.

## partial

`partial(A,x)`

Differentiate each component with respect to a declared axis and keep its kind. For x²y the x derivative is 2xy.

## grad

`grad(f)`

Return the vector of first derivatives of a scalar in Euclidean coordinates. The corresponding covector is d(f).

## jacobian

`jacobian(F)`

Differentiate a vector field. Row i, column j contains the derivative of component i with respect to coordinate j.

## div

`div(F)`

Trace the vector field Jacobian. A positive value measures local expansion in the Euclidean volume convention.

## curl

`curl(F)`

In three dimensions use the cyclic differences of partial derivatives. Equivalently lower the vector, apply d, take the Hodge star, then raise.

## hessian

`hessian(f)`

Return the matrix of second derivatives. Mixed entries agree because polynomial partial derivatives commute.

## laplacian

`laplacian(f)`

Sum pure second derivatives. This equals div(grad f) in the chart. This operator is distinct from the Laplace integral transform.

## flat

`flat(F)`

Lower a vector to a one-form using the identity metric. This is a single-argument operation. The imported exact function metric.flat takes an explicit table.

## sharp

`sharp(alpha)`

Raise a one-form to its Euclidean vector. Component values are unchanged.

## wedge

`wedge(alpha,beta)`

Take the alternating product. Repeated directions vanish. Sorting basis factors contributes the permutation sign. Scalars act by multiplication. Degree exceeding the dimension is rejected.

## star

`star(alpha)`

Euclidean Hodge dual in declaration order. A k-form becomes an (n−k)-form. For example ⋆(dx ∧ dz) = −dy in ordered xyz coordinates. A top form maps to a scalar.

## d

`d(alpha)`

Exterior derivative. Differentiate each coefficient and wedge its differential on the left. On P dx + Q dy the result is (∂xQ − ∂yP) dx ∧ dy. Inputs must have degree below the chart dimension.

## assert

`assert omega = zero`

Check that every coefficient vanishes, or compare two named fields of the same kind. Sampling particular points cannot replace this check.

## surface

`surface alpha beta (disk,16,1; u; v; 1-u^2-v^2; 0)`

Compare circulation and flux on a parametrized disk or square. Measure area with a conformally scaled ambient metric. See [the soap film](Film.md) for the parameter domains, orientation, pullback and surface Hodge star.

## stokes

`stokes alpha beta (0.4,12; -1,-1; 1,-1; 1,1; -1,1)`

Supply a one-form and its directly computed exterior derivative on three axes. Lift ordered vertices to z = b(x²+y²). The first argument is b and the second sets 1–24 subdivisions. The 3–32 vertices close automatically. Compare midpoint circulation with oriented triangle centroid flux. Reversal changes both signs. A small gap alone gives no error bound.

## Worked program

[stokes.tsr](https://github.com/nemonesciat/TensorScript/blob/main/examples/stokes.tsr) · [Implementation](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/calculus.ts)

```text
chart Cartesian(x,y,z)
F = vector(-y,x,x*y)
alpha = flat(F)
beta = d(alpha)
dual = star(beta)
spin = sharp(dual)
rotation = curl(F)
assert spin = rotation
dx = form1(1,0,0)
dy = form1(0,1,0)
area = wedge(dx,dy)
closed = d(beta)
assert closed = zero
stokes alpha beta (0.4,12; -1,-1; 1,-1; 1,1; -1,1)
```

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.35.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
