# Sculpting a conformal metric

[Editable geometry source](examples/metric-relief.tsr) · [Numerical kernel](src/fields/relief.ts)

For directional pins see [directional metrics](OPERATORS.md). The equations below specialize to zero directional stretch.

A pin of height h and width w contributes h exp(−r²/w²) to the log length scale φ. Up to three pins fit within the geometry parser's expression budget. The surface plot represents φ and does not assert an isometric embedding.

    g = exp(2φ)(dx² + dy²) + dz² − dt²
    K = −exp(−2φ)(φxx + φyy)

For a single positive pin K changes sign at radius w. For multiple pins the Laplacians add before the common scale factor is applied.

Call relief(pins) to obtain sample(x,y), ray(y), the generated source and the central velocity. With spatial speed one, z constant and t′ = √2, the four-velocity has squared norm −1. Write α for the planar heading. Then x′ = exp(−φ) cos α, y′ = exp(−φ) sin α and α′ = x′φy − y′φx.

In a parallel rest frame the boosted longitudinal and z directions have zero tide. The planar normal has tide K. The initially stationary cloud thus has separation map diag(1,J,1), with J″ = −KJ, J(0) = 1 and J′(0) = 0. A zero of J is a focus. The displayed neighboring rays are independent finite trajectories and need not realize those Jacobi initial conditions.

The current solver uses the metric connection for general directional fields. The fast path uses 192 RK4 steps. The reference test sends the generated source through geometry() and tidalHistory() and compares the path, normal tide and separation at all 97 shared samples. This is a numerical cross-check.
