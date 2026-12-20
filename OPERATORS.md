# TensorScript operator inventory · 0.25-dev

[Located vertices](wiki/Diagrams.md) · vertex3 and its local operations.

[Graph geometry](wiki/Sculptor.md) · sculpt, height, secondForm, shapeOperator, meanCurvature.

[Square atlases](wiki/Atlas.md) · painted, stitch, compose2.

Choose the appropriate source dialect. They currently have separate evaluators.

| Source | Executable now | Boundary |
| --- | --- | --- |
| [Polynomial chart](examples/field-hessian.tsr) | partial, grad, jacobian, div, curl, d, hessian, laplacian, flat, sharp, wedge, star, stokes, surface | Integer polynomials in two or three Cartesian coordinates. Curl is 3D. Hessian and Laplacian take scalars. Component comparisons are exact within polynomial limits. [Stokes](EXTERIOR.md) compares numerical quadratures on graph patches. |
| [Geometry](examples/gram.tsr) | scalarfield, vectorfield, d, grad, hessian, laplaceBeltrami, covariant, div, tensor, metric, inverse, raise, lower, contract, inner, norm2, gram, gramdet, det, project, connection, riemann, weyl, einstein, along, loopAngle, tangentArea, loopK, gaussian, transport, holonomy, chart transitions, reframe, unframe, pair and pullbacks | Numerical components in named 2–4 dimensional frames. Geometry uses real samples. Metric expressions carry first and second derivatives. |
| Exact definitions | Named integer tensor spaces, duals, composition, application, contraction, Einstein wiring, reusable definitions and symbolic identities in supported fragments | Lean export covers selected constructions. There is no universal proof translation. |
| Host API | Recurrent state updates, geodesics, parallel transport, tidal histories, metric sculpting | The exported metric is executable source. UI controls and trajectories are separate. |

A scalar Laplacian is the trace of the Cartesian Hessian. The Laplace transform is an integral over a domain. The transform, general field integrals, Fourier transforms and general covariant field calculus are pending. The chart Hodge star uses an oriented Euclidean metric. The [surface sampler](wiki/Film.md) supports the one-form star for the induced metric. General ambient metric stars remain open.

## Gram measurements

Use dimensionless vectors on one frame. The first argument of gram is the name of a separate frame indexing the chosen vector list. For G = gram(Pair,g,u,v), det(G) and gramdet(g,u,v) return the signed Gram determinant. The latter accepts one to the ambient dimension many vectors. lower(u,g,1) computes the metric dual. inner(g,u,v) pairs that dual with v. norm2(g,u) is the signed quadratic form. For a positive metric the parallelogram area is √det(G). In indefinite signature the determinant can be negative or vanish for independent vectors. det on a square two-slot tensor returns the determinant of its coordinate array. Only suitable transformation laws make such a number invariant. Treat near-zero values with care.

## Directional sculpting

[Example metric](examples/metric-direction.tsr). A pin adds a Gaussian of weight w times its height to φ and w times its stretch times (cos 2θ, sin 2θ) to (a,b). The angle is in degrees in the editor. With r = hypot(a,b) and A = [[a,b],[b,−a]], the planar metric is

    g = exp(2φ) (I + A)² / (1 − r²).

Each of three pins has absolute stretch at most 0.25, so r ≤ 0.75. The two eigenvalues are positive and reciprocal after removing exp(2φ). Thus sqrt(det g) = exp(2φ). Overlapping pins combine by summing their doubled-angle components. A single positive stretch points along θ, identified modulo 180°. At zero stretch no axis is preferred. Metric component formulas allow up to 512 tokens.

The preview integrates the coordinate geodesic equation and signed transverse Jacobi equation. The full geometry evaluator independently derives the connection and curvature from exported expressions. Tests compare the resulting trajectories and tides. Numerical agreement is evidence for these samples.

## Metric calculus

[Sphere height](examples/metric-calculus.tsr) uses f = cos(theta). Its covariant Hessian equals −fg, so its metric trace is −2f. Changing the chart point resamples the expressions. In polar coordinates on the flat plane, try g = metric(P; 2,0; 1,0,0,r^2) after declaring frame P(r,a) +. For f = scalarfield(g; r^2), the ordinary second derivative in a vanishes, but the covariant aa component is 2r². The trace is 4, just as for x²+y² in Cartesian coordinates.

Use dimensionless formulas in the metric's coordinates. d(f) is the covector of first partials. grad(f) raises it. hessian(f) subtracts Γᵏᵢⱼ ∂ₖf from ∂ᵢ∂ⱼf. laplaceBeltrami(f) contracts with the inverse metric, retaining the signs in indefinite signature. covariant(X) returns ∇ⱼXⁱ in upper then lower order. div(X) traces it. X can be a gradient or a vectorfield(g; component expressions) in coordinate order. A gradient uses the raised Hessian by metric compatibility, so comparing div with the Laplacian checks contraction consistency and shares the Hessian calculation.

These are numerical chain-rule evaluations through second order. Only declared fields and gradients keep derivative information. Ordinary tensor arithmetic returns samples. No time evolution or integral transform is implied.

## Routed sheets and seams

Run [the two-chart ribbon](https://github.com/nemonesciat/TensorScript/blob/main/examples/ribbon.tsr) in the geometry dialect. A rank-four tensor travels through A and B. The first transition keeps the frame and the return reverses the transverse axis. Component (1,1,1,2) changes from 2 to −2 Pa. Subtracting the return from the original gives 4 Pa. Replace the last −1 with 1 for a cylinder.

- `sheetAt(g; u,v; 2u 2d 3d; Pa; 1=2,6=-1)` uses dimensions followed by u for upper and d for lower. Entries use one-based row-major offsets, last index fastest. Write 0 for an empty sheet. Omitted entries vanish. Use 1 for dimensionless data. Limits are eight slots, dimensions 2–12, 16,384 entries and 32,000 source characters.
- `vertex3(g; u,v; pass; T)` carries every slot. Each slot uses a tangent plane and fixed extra axes. Upper slots use the transport matrix, lower slots its inverse transpose. In the local orthonormal frame `joinSheets` and `subtractSheets` require compatible units and slots, `entry` takes one-based coordinates, and `traceAxes` contracts two distinct equal-size axes using the orthonormal metric for same variance. Standard three-component operations require dimensionless inputs.
- `seamAt(h; s,t; T; a,b,c,d)` identifies the current exit with the target entry by a row-major orthogonal matrix in the two local orthonormal frames. Use pass to reach the exit first and another pass to continue. Chain any number within the declaration and integration budgets. The user supplies the identification. Orthogonality is checked at that point. Smoothness on overlaps and global consistency are separate obligations.

## Networks across painted charts

[Open the atlas network workshop](https://nemonesciat.github.io/Tensor-Space/atlas-network-068.html#atlasNetwork) or [run the two-route example](https://github.com/nemonesciat/TensorScript/blob/main/examples/atlas-network.tsr).

`upper = crossEdge(seed; gB; E,S,-1,0.4; 48)` starts at the site of seed. It integrates along a straight chart segment to the east edge at (1,0.4), then enters the south edge of gB at (−0.4,−1). The sign reverses the edge parameter. The outward normal maps to the inward normal. Upper and lower slots use the orthogonal frame identification and its inverse transpose. Additional axes stay fixed. The result is located at the entry. Continue with another crossEdge or use vertex3 to reach the destination.

Both metrics must be painted or sculpted squares with Euclidean rims. Each metric name identifies a patch. Repeated uses of an edge must agree on its partner and sign, including reverse crossings. Self-gluing uses distinct edges. Use a parameter strictly between −1 and 1. Steps default to 24 and range from 4 to 128 within the 4096-step program budget. The checks cover used edge pairs. They do not certify regularity at corners.

To isolate the effect of paint, keep all joins and paths fixed and remove the brush parameters from painted. Compare the final norm. In Tensor Space, Flat atlas also removes sculpted heights. Diagram exports record the patch metrics and the actual crossings. Save the project to preserve the editable topology and placement.

## Living atlas

[Explore in 3D](https://nemonesciat.github.io/Tensor-Space/living-069.html#livingAtlas) or [run the sample](https://github.com/nemonesciat/TensorScript/blob/main/examples/living-atlas.tsr).

`mid = wireAt(seed; 1,0.4; 24,48)` returns a located tensor halfway along the straight chart segment from seed to (1,0.4). The index runs from zero to the stated step count inclusive. Use 4–128 steps. The integrator checks the full segment and charges its full step count. This gives the same RK4 grid as an ordinary wire. Each sample uses the local orthonormal frame, with upper and lower slots transported separately. You can feed it into subsequent vertices.

Use crossEdge to change charts. To inspect the approach, sample from the original input to the exit. To inspect the departure, sample from the crossEdge result to the next waypoint. The 3D folding and paint relief are display choices. Transport uses the metric in the program. Playback follows computational stages with equal time per segment within a wire. It represents neither elapsed physical time nor arc length.

## Dynamic geometry

[Open the experiment](https://nemonesciat.github.io/Tensor-Space/dynamic-070.html#dynamicGeometry) · [Runnable source](https://github.com/nemonesciat/TensorScript/blob/main/examples/dynamic.tsr) · [Paper XIV, §§1 and 4](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/blob/main/notes/visibility/paper-xiv-memory.tex)

The autonomous driver uses $u=e^{it}$ and $w=x+iy$. Each tick computes $t'=3t+2\arctan(\operatorname{Re}(w\bar u)/b)$ modulo a full turn and $w'=u+w/4$. The degree-seven realization in the paper uses $b=16$. Use integer $b\ge4$, or 0 to switch off the memory correction. Start with $|w|\le1.5$. These are floating-point orbits. The following coupling is a new numerical experiment. The theorem about the driver's invariant set supplies no theorem about the evolving metric.

1. Transport a tensor with vertex3 on a painted square. The old metric stays fixed along this leg.
2. Write `g1 = metricStep(hit1; 16,0.54,0.78,0.52; 0.4,0.6,-0.2)`. The controls are b, signed gain (±0.6), retention (0–1) and radius (0.2–1). Supply the initial angle in radians and memory only on the first step. Subsequent calls inherit the next state from the arrival's metric.
3. The signal is the dot product of the first two row entries with $(\cos t,\sin t)$ divided by the full component norm, or zero for a zero tensor. An optional fifth control selects the one-based start of another final-slot row. This readout depends on the chosen frame. Multiply the signal by gain to get the new stamp strength. Decay existing strengths by retention, drop zeros and keep the last five nonzero stamps including the new one. The conformal metric is $g=e^{2f}I$, with the same tapered log-length field as painted. The feedback loop runs from transport to the metric and back into later transport. The autonomous angle and memory receive no metric input.
4. Write `T1 = resumeAt(hit1,g1)`. This identifies the two local orthonormal frames at the same point and preserves components, units and variance. Continue with `hit2 = vertex3(g1; 0.32,0.28; pass; T1; 48)`. The updated metric also works with geometric derivatives and curvature. Inspect the evolution and stamps fields in CLI geometry output.

For a frozen control use zero gain and unit retention. The demonstration uses prescribed chart paths with discrete metric changes at arrivals. It does not solve a gravitational field equation.

## Shared metric feedback

[Run the two-traveller workshop](https://nemonesciat.github.io/Tensor-Space/shared-071.html#sharedGeometry) · [Executable example](https://github.com/nemonesciat/TensorScript/blob/main/examples/shared.tsr)

`g1 = sharedStep(ha,hb; 16,0.54,0.78,0.52; 1,1; 0.4,0.6,-0.2)` reads two to five distinct located tensors on the same painted metric. Supply denominator, gain, retention and radius, then one signed weight in [−1,1] per tensor in input order. Give the initial phase and memory only on the first round. The common Paper XIV driver advances once per round. Each tensor uses the first row of its final slot as in metricStep. Contributions add in log length, so equal and opposite contributions at the same point cancel.

All arrivals see the old geometry. The new field includes every current stamp, including zero weights, then fills any remaining capacity up to five with the strongest previous stamps by absolute strength, faded by retention. Ties follow stored order. New stamps are ordered by source name so permuting arrivals with their weights gives the same field. With five arrivals no old stamps survive. Use `a1 = resumeAt(ha,g1)` and `b1 = resumeAt(hb,g1)` to continue on the same new metric. Inspect the metric's events for individual signals.

Set the second weight to zero throughout to test how B influences A. B still travels. The frame-dependent coupling and finite history are experimental choices outside Paper XIV. Use vertex3 for prescribed routes.

For a path that evolves too, use `ha = advanceAt(a0; 0.2,48)`. Each coordinate x moves by stride × (1 − x²) × the corresponding first-row component divided by the full norm. Zero tensors stay still. A stride in [0, 0.5] keeps the endpoint in the chart. The tensor travels by parallel transport along this straight segment. Its new components steer the following leg. This is a discrete steering rule in chart coordinates, distinct from geodesic motion.
