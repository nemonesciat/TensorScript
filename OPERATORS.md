# TensorScript operator inventory · 0.16-dev

Choose the appropriate source dialect. They currently have separate evaluators.

| Source | Executable now | Boundary |
| --- | --- | --- |
| [Polynomial chart](examples/field-hessian.tsr) | partial, grad, jacobian, div, curl, d, hessian, laplacian | Integer polynomials in two or three Cartesian coordinates. Curl is 3D. Hessian and Laplacian take scalars. Component comparisons are exact within polynomial limits. |
| [Geometry](examples/gram.tsr) | tensor, metric, inverse, raise, lower, contract, inner, norm2, gram, gramdet, det, project, connection, riemann, weyl, einstein, chart transitions and pullbacks | Numerical components in named 2–4 dimensional frames. Geometry uses real samples. Metric expressions carry first and second derivatives. |
| Exact definitions | Named integer tensor spaces, duals, composition, application, contraction, Einstein wiring, reusable definitions and symbolic identities in supported fragments | Lean export covers selected constructions. There is no universal proof translation. |
| Host API | Recurrent state updates, geodesics, parallel transport, tidal histories, metric sculpting | The exported metric is executable source. UI controls and trajectories are separate. |

A scalar Laplacian is the trace of the Cartesian Hessian. The Laplace transform is an integral over a domain. The transform, general field integrals, Fourier transforms and general covariant field calculus are pending. Library examples of particular forms are narrower than a general Hodge operator.

## Gram measurements

Use dimensionless vectors on one frame. The first argument of gram is the name of a separate frame indexing the chosen vector list. For G = gram(Pair,g,u,v), det(G) and gramdet(g,u,v) return the signed Gram determinant. The latter accepts one to the ambient dimension many vectors. lower(u,g,1) computes the metric dual. inner(g,u,v) pairs that dual with v. norm2(g,u) is the signed quadratic form. For a positive metric the parallelogram area is √det(G). In indefinite signature the determinant can be negative or vanish for independent vectors. det on a square two-slot tensor returns the determinant of its coordinate array. Only suitable transformation laws make such a number invariant. Treat near-zero values with care.

## Directional sculpting

[Example metric](examples/metric-direction.tsr). A pin adds a Gaussian of weight w times its height to φ and w times its stretch times (cos 2θ, sin 2θ) to (a,b). The angle is in degrees in the editor. With r = hypot(a,b) and A = [[a,b],[b,−a]], the planar metric is

    g = exp(2φ) (I + A)² / (1 − r²).

Each of three pins has absolute stretch at most 0.25, so r ≤ 0.75. The two eigenvalues are positive and reciprocal after removing exp(2φ). Thus sqrt(det g) = exp(2φ). Overlapping pins combine by summing their doubled-angle components. A single positive stretch points along θ, identified modulo 180°. At zero stretch no axis is preferred. Metric component formulas allow up to 512 tokens.

The preview integrates the coordinate geodesic equation and signed transverse Jacobi equation. The full geometry evaluator independently derives the connection and curvature from exported expressions. Tests compare the resulting trajectories and tides. Numerical agreement is evidence for these samples.
