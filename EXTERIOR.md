# Exterior calculus on polynomial charts

Run `npm run tsr -- run examples/stokes.tsr`. This example starts with F = (−y,x,xy). The compiler finds dα = 2 dx∧dy + y dx∧dz + x dy∧dz and checks that its Euclidean Hodge dual corresponds to curl F = (x,−y,2).

## Exact operations

Use two or three orthonormal Cartesian coordinates, oriented in declaration order. All component polynomials use integer coefficients. Existing degree, size and coefficient limits apply. Forms list coefficients in increasing axis order, so in three dimensions a two-form uses xy, xz, yz.

- `flat(F)` converts a vector to a one-form. `sharp(alpha)` is its inverse.
- `wedge(a,b)` multiplies alternating forms. Shared basis directions give zero. Scalars have degree zero. Output degree above the chart dimension is rejected.
- `star(a)` uses the positively oriented Euclidean volume form. In three dimensions star(dx∧dz) = −dy. A top form maps to a scalar.
- `d(alpha)` uses the alternating coordinate derivatives. `assert` checks polynomial coefficients exactly. There is no variable metric in this chart evaluator.

## Numerical comparison

`stokes alpha beta (0.4,12; -1,-1; 1,-1; 1,1; -1,1)` requires beta = d(alpha) and three axes. The first number is b in the graph z = b(x²+y²). The second is the subdivision count n from 1 to 24. Supply 3 to 32 ordered vertices in the xy plane. Parameters have magnitude at most 32.

The lifted edges use n midpoint samples each. The oriented triangles from the origin to successive vertex pairs use n² centroid samples each. Overlap and self-intersections count with signed multiplicity. Reversing the vertex order reverses both integrals.

For α = P dx + Q dy + R dz the pulled-back coefficients are P + R zₓ and Q + R zᵧ. For β with coefficients A,B,C the surface density is A + B zᵧ − C zₓ. All coefficients are evaluated on the graph.

Run prints the two estimates and their signed difference. JSON includes per-edge and per-triangle totals. The compiler recomputes them from source on import. A small difference is a numerical observation. It does not prove Stokes’ theorem or bound either quadrature error.
