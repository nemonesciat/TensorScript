# Real frames and metric geometry

A frame gives coordinates and orientation. Its metric supplies lengths and the Levi-Civita connection. The evaluator propagates first and second derivatives of formulas at a point by the chain rule. Ordinary tensor arithmetic retains sampled values. Near singularities and cancellation require numerical care.

## In this chapter

[frame](#frame) · [tensor](#tensor) · [unit](#unit) · [metricChart](#metricchart) · [divergence](#divergence) · [metric](#metric) · [inverse](#inverse) · [raise](#raise) · [lower](#lower) · [contract](#contract) · [add](#add) · [sub](#sub) · [project](#project) · [inner](#inner) · [norm2](#norm2) · [gram](#gram) · [gramdet](#gramdet) · [det](#det) · [scalarfield](#scalarfield) · [vectorfield](#vectorfield) · [d](#d) · [grad](#grad) · [hessian](#hessian) · [laplaceBeltrami](#laplacebeltrami) · [covariant](#covariant) · [div](#div) · [connection](#connection) · [riemann](#riemann) · [weyl](#weyl) · [einstein](#einstein) · [sheetAt](#sheetat) · [advanceAt](#advanceat) · [sharedStep](#sharedstep) · [metricStep](#metricstep) · [resumeAt](#resumeat) · [wireAt](#wireat) · [crossEdge](#crossedge) · [seamAt](#seamat) · [vertex3](#vertex3) · [sculpt](#sculpt) · [height](#height) · [secondForm](#secondform) · [shapeOperator](#shapeoperator) · [meanCurvature](#meancurvature) · [painted](#painted) · [stitch](#stitch) · [compose2](#compose2) · [along](#along) · [loopAngle](#loopangle) · [tangentArea](#tangentarea) · [loopK](#loopk) · [gaussian](#gaussian) · [transport](#transport) · [holonomy](#holonomy) · [reframe](#reframe) · [unframe](#unframe) · [pair](#pair) · [jacobian](#jacobian) · [pullback](#pullback) · [transformConnection](#transformconnection) · [transformRiemann](#transformriemann) · [pi](#pi) · [sin](#sin) · [cos](#cos) · [exp](#exp)

## frame

`frame Sphere(theta,phi) +`

Declare two to four coordinates. The final + or − sign sets orientation. The metric entries, separately, determine signature. Use the ASCII minus sign in source.

## tensor

`tensor(V V*; Pa; 1,2,3,4)`

List primal and dual slots, a unit label or 1, then row-major finite entries. The example uses a two-axis frame. Up to eight slots and 16,384 entries are supported.

## unit

`tensor(V; m; 3,4)`

A unit is a single label for the whole array. Matching labels are required for addition. There is no automatic scale conversion or general unit algebra.

## metricChart

`metricChart M(x,y,z)`

Start a symbolic polynomial metric chart. See Metric-Charts for the exact four-line program.

## divergence

`prove divergence(G) = zero`

Check the covariant divergence of the mixed target by exact polynomial cancellation on the regular chart.

## metric

`g = metric(Sphere; 1.2,0; 1,0,0,sin(theta)^2)`

Define a symmetric nondegenerate covariant metric at a coordinate point. Without the point section evaluation starts at zero, which may be a singular coordinate choice.

## inverse

`inverse(g)`

Invert the dimensionless symmetric metric to get two upper slots. Degenerate input has no inverse.

## raise

`raise(T,g,1)`

Contract the inverse metric into a lower slot. The one-based slot number and frame must match.

## lower

`lower(T,g,1)`

Contract g into an upper slot. This is the metric dual on a vector. Raising the same slot recovers the original up to roundoff.

## contract

`contract(R,1,3)`

Sum over two distinct opposite-variance slots in the same frame. Contracting slots 1 and 3 of the mixed Riemann tensor yields Ricci.

## add

`add(A,B)`

Sum compatible arrays. Slots, frame orientations and unit labels must agree.

## sub

`sub(A,B)`

Subtract compatible samples. Inspect a residual and compare it with the scale of the operands.

## project

`project(x,u,g)`

Return u times g(x,u)/g(u,u). The line direction must be non-null. In an indefinite metric a nonzero direction can have zero squared length.

## inner

`inner(g,u,v)`

The bilinear pairing g(u,v) for dimensionless vectors in the metric frame.

## norm2

`norm2(g,u)`

Return g(u,u), a signed quadratic value. A negative value is possible in indefinite signature.

## gram

`gram(Pair,g,u,v)`

Build the matrix of all mutual inner products. Pair is a separate frame with one coordinate per listed vector.

## gramdet

`gramdet(g,u,v)`

Return the signed determinant of the Gram matrix. For two vectors in positive signature the square root gives parallelogram area. Indefinite metrics may give zero on an independent family.

## det

`det(A)`

Take the coordinate determinant of a dimensionless square two-slot array. Under a change of basis its transformation depends on slot variance.

## scalarfield

`scalarfield(g; cos(theta))`

Define a scalar function sampled at the point of g. Its coordinate derivatives support differential operations.

## vectorfield

`vectorfield(g; sin(theta),0)`

Declare one formula per contravariant component. A component list alone does not encode the connection correction.

## d

`d(f)`

Return the covector of first partials of a scalar field. Use a polynomial chart for exterior differentiation of higher forms.

## grad

`grad(f)`

Raise the differential with the inverse metric. The gradient retains derivative information for covariant differentiation.

## hessian

`hessian(f)`

Compute the covariant Hessian by subtracting Γᵏᵢⱼ ∂ₖf from the ordinary second derivatives. This matters even on a flat plane in polar coordinates.

## laplaceBeltrami

`laplaceBeltrami(f)`

Trace the covariant Hessian with the inverse metric. For cos(theta) on the unit sphere the value is −2 cos(theta).

## covariant

`covariant(X)`

Return ∇ⱼXⁱ with upper vector slot first and lower derivative slot second. X must be a vector field or a gradient.

## div

`div(X)`

Trace the covariant derivative. For a gradient, this uses the same Hessian data as laplaceBeltrami.

## connection

`Gamma = connection(g)`

Compute Levi-Civita connection coefficients from the metric and its first derivatives. Their coordinate transformation contains second derivatives of the chart change.

## riemann

`R = riemann(Gamma)`

Compute mixed curvature from the metric behind the connection. For a unit two-sphere the scalar curvature obtained by tracing twice is +2.

## weyl

`weyl(R)`

Remove the Ricci and scalar parts from the lowered curvature. Requires at least three dimensions. In dimension three the Weyl tensor vanishes identically up to numerical error.

## einstein

`einstein(Ric,g,S)`

Form Ric − Sg/2. The caller supplies the Ricci tensor and scalar. Shape checks cannot establish that they came from the same curvature calculation.

## sheetAt

`T = sheetAt(g; 0,0; 2u 2d; Pa; 1=2,4=3)`

Place a sparse mixed tensor in local orthonormal axes. See [sheets](Diagrams.md).

## advanceAt

`ha = advanceAt(a0; 0.2,48)`

Let a tensor steer its next segment on a [shared painted chart](Atlas.md#shared-metric-feedback).

## sharedStep

`g1 = sharedStep(ha,hb; 16,0.54,0.78,0.52; 1,1; 0.4,0.6,-0.2)`

Synchronize [shared metric feedback](Atlas.md#shared-metric-feedback) from multiple arrivals.

## metricStep

`g1 = metricStep(hit1; 16,0.54,0.78,0.52; 0.4,0.6,-0.2)`

Update a painted metric from an arriving tensor and the [Paper XIV driver](Atlas.md#dynamic-geometry).

## resumeAt

`T1 = resumeAt(hit1,g1)`

Keep orthonormal components at the same point in the updated metric.

## wireAt

`mid = wireAt(seed; 1,0.4; 24,48)`

Sample all slots at a step of a [transported wire](Atlas.md#living-atlas).

## crossEdge

`y = crossEdge(x; gB; E,S,-1,0.4; 48)`

Transport to an edge, then carry all slots through a checked [atlas identification](Atlas.md).

## seamAt

`B = seamAt(h; -1,0; A; 1,0,0,-1)`

Glue the current point to a new chart using an orthogonal frame map.

## vertex3

`y = vertex3(g; 0.3,0.1; apply; A,x; 24)`

Transport inputs in the orthonormal tangent plane plus a flat line, then evaluate locally. See [ports and diagrams](Diagrams.md).

## sculpt

`g = sculpt(A; 0,0; 0.25,0.25,0.25,0.25,0.25,0.25,0.25,0.25,0.25,0.25,0.25,0.25,0.25,0.25,0.25,0.25,0.25,0.25,0.25,0.25,0.25,0.25,0.25,0.25,0.25)`

Induced metric of a square height graph with 25 coefficients in [−3,3]. See [Sculptor](Sculptor.md).

## height

`z = height(g)`

Height at the sculpt sample.

## secondForm

`b = secondForm(g)`

Second fundamental form of a sculpted graph using the upward normal.

## shapeOperator

`S = shapeOperator(g)`

Raise the first index of the second fundamental form of a sculpted graph.

## meanCurvature

`H = meanCurvature(g)`

Half the trace of the shape operator with upward normal.

## painted

`g = painted(A; 0,0; 0,0.25,0.55,0.45)`

A conformal square metric with up to five x,y,radius,strength stamps. Radius 0.2–1 and strength within ±0.6. See [atlas](Atlas.md).

## stitch

`J = stitch(P,gB; E,S,-1)`

Check a painted or sculpted path endpoint against the next sample and construct the signed edge identification. Use E,N,W,S and sign ±1. See [atlas](Atlas.md).

## compose2

`H = compose2(J,P)`

Apply the dimensionless two-dimensional map P first, then J. Intermediate frames must match.

## along

`P = along(g; 16; 0,0; 0.1,0; 0.2,0; 0.3,0)`

Parallel transport along 1–32 cubic Bézier segments in a positive definite 2D metric. Supply 3n+1 control pairs starting at the metric sample and 4–512 steps per segment within the 4096-step program budget. See [paths](Paths.md).

## loopAngle

`theta = loopAngle(P)`

Principal return angle in radians relative to increasing coordinate order. Supply a closed along result with nondegenerate signed area.

## tangentArea

`A = tangentArea(P)`

Signed coordinate area times the initial metric density. The metric is frozen at the base point.

## loopK

`K = loopK(P)`

Divide principal angle by signed tangent area. Shrink the loop and refine resolution before interpreting the number. See [the experiment](Paths.md).

## gaussian

`K = gaussian(g)`

Evaluate half the scalar curvature of a two-dimensional positive definite metric at its sample.

## transport

`P = transport(g; 3.141592653589793,128)`

Integrate the Levi-Civita transport matrix along the first coordinate of a positive definite two-dimensional metric g. Supply a signed interval and 4–512 steps. P uses the two local coordinate bases, before applying any closing seam.

## holonomy

`H = holonomy(g; 6.283185307179586,-1,128,2)`

Supply a positive period, transverse sign ±1, 4–512 steps per circuit and 1–32 whole circuits. The seam identifies the two ends. Use v = 0 for reflection. See [the Möbius example](Holonomy.md).

## reframe

`U = reframe(T,J)`

Apply an invertible dimensionless square map J to every primal slot and its inverse transpose to every dual slot. All slots must start in the source frame. Units are preserved. See [the seam calculation](Seams.md).

## unframe

`T = unframe(U,J)`

Reverse the component change at the same point. All slots start in the target frame. An ill-conditioned inverse can be rejected.

## pair

`reading = pair(a,x)`

Evaluate a dimensionless covector on a dimensionless vector in one frame. Produces a numerical scalar.

## jacobian

`J = jacobian(g,Cartesian; r*cos(phi),r*sin(phi))`

Differentiate target coordinates with respect to the source coordinates of g. The frames must have equal dimension and the Jacobian must be invertible at the point.

## pullback

`pullback(flat,J)`

Evaluate the target metric at the mapped point and form JᵀgJ. For the polar-to-Cartesian transition the Euclidean result is diag(1,r²).

## transformConnection

`transformConnection(flat,J)`

Transform the target connection to the source coordinates, including the inhomogeneous second derivative term. These coefficients have an inhomogeneous transformation law.

## transformRiemann

`transformRiemann(flat,J)`

Transform target mixed curvature by the appropriate Jacobian and inverse Jacobian factors. Compare with curvature computed from the pulled-back metric.

## pi

`pi`

Numerical circular constant available in field and metric expressions. A formula may also use coordinates, decimals, parentheses and arithmetic with integer powers from −16 through 16.

## sin

`sin(theta)`

Sine in radians. The jet evaluator propagates its first two derivatives. A sphere metric often contains sin(theta)^2.

## cos

`cos(theta)`

Cosine in radians. Used for the unit sphere height and Cartesian projections.

## exp

`exp(2*x)`

Natural exponential with its chain-rule derivatives. Large arguments can overflow floating-point evaluation.

## Worked program

[metric-calculus.tsr](https://github.com/nemonesciat/TensorScript/blob/main/examples/metric-calculus.tsr) · [Implementation](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/geometry.ts)

```text
frame Sphere(theta,phi) +
g = metric(Sphere; 1.2,0; 1,0,0,sin(theta)^2)
f = scalarfield(g; cos(theta))
df = d(f)
V = grad(f)
dual = lower(V,g,1)
difference = sub(dual,df)
H = hessian(f)
D = covariant(V)
flux = div(V)
L = laplaceBeltrami(f)
check = sub(flux,L)
X = vectorfield(g; sin(theta),0)
source = div(X)
```

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.50.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
