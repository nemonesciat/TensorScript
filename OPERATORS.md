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
