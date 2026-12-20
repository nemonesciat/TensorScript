# Geometry for tensor diagrams

[Open the diagram workshop](https://nemonesciat.github.io/Tensor-Space/diagrams-066.html#diagramGeometry) · [Run the example](https://github.com/nemonesciat/TensorScript/blob/main/examples/diagram.tsr) with `node src/cli.mjs geometry examples/diagram.tsr`.

## A fork and a reunion

The seed vector (1,0,0) travels from (−0.65,0) along two sides of a diamond to (0.65,0). One branch negates it. In a flat plane the two contributions cancel. For the sphere use $g=\cos^2(v)\,du^2+dv^2$. For the hyperbolic plane use $g=\cosh^2(v)\,du^2+dv^2$. Both work in a single regular chart around the equator or reference geodesic.

For $g=f(v)^2du^2+dv^2$ the angle change in the orthonormal frame along the upper path is $2a(f(b)-f(0))/b$, with half-width a and height b. The lower path has the opposite angle. The sum has second component twice the sine of the upper angle. With $a=0.65$ and $b=0.55$ this gives about −0.68312 on the sphere and +0.71689 on the hyperbolic plane.

## A node is a local operation

`y = vertex3(g; 0.3,0.1; apply; A,x; 24)` uses a declared surface metric, two coordinates, an operation, comma-separated ports and an optional step count (default 24, range 4–128). Each port is a previous vertex in the same metric or a finite scalar literal. Insert a `pass` vertex to route a wire through a waypoint. Nodes at equal coordinates require no transport. Scalars are unchanged.

The fiber at a node is the tangent plane plus a fixed one-dimensional Euclidean factor. This models a product with a line. The third axis is not the varying surface normal. A coordinate-straight wire integrates Levi-Civita transport by RK4. If $C^TC=g$ with C upper triangular positive on the diagonal and P the coordinate transport, the orthonormal component map is

$$
Q=(C_{end}P C_{start}^{-1})\oplus 1.
$$

Every upper slot receives Q and every lower slot receives its inverse transpose. The receiving node then evaluates in its local orthonormal basis. The CLI reports arrival angles in radians and sampled metric drift. Refine steps when comparing small residuals. The 4096-step program budget applies across wires. Keep paths in a single regular positive-definite chart.

## Port reference

- Constructors `scalar`, `vector`, `covector`, `matrix`, `stretch`, `rotate` and `shear` use scalar components. Matrix entries are row-major. Rotation is in the local first two axes. Shear adds a multiple of the second coordinate to the first.
- `pass` preserves type. Maps support `compose` (second first), `plus`, `minus`, `transpose`, `inverse`, `det`, `trace` and `iterate` (map, multiplier, integer from 0 to 12).
- `apply` takes a map and vector. `pull` takes a map and covector. `outer` takes a vector and covector. `pair` evaluates a covector on a vector. `asRow` and `asColumn` identify duals in the local orthonormal frame.
- `slices` assembles three maps as the three output slices of a bilinear map. `bind` fixes its first argument. `contract` evaluates it on two vectors.
- `add`, `scale` and `norm` supply vector addition, scalar multiplication and length. Scalar arithmetic uses `scalarPlus`, `scalarMinus` and `mul`.

These results depend on placement, routes and frame conventions. A residual from sending the operands of a local identity along different routes is not a counterexample to the identity.

## Routed sheets and seams

Run [the two-chart ribbon](https://github.com/nemonesciat/TensorScript/blob/main/examples/ribbon.tsr) in the geometry dialect. A rank-four tensor travels through A and B. The first transition keeps the frame and the return reverses the transverse axis. Component (1,1,1,2) changes from 2 to −2 Pa. Subtracting the return from the original gives 4 Pa. Replace the last −1 with 1 for a cylinder.

- `sheetAt(g; u,v; 2u 2d 3d; Pa; 1=2,6=-1)` uses dimensions followed by u for upper and d for lower. Entries use one-based row-major offsets, last index fastest. Write 0 for an empty sheet. Omitted entries vanish. Use 1 for dimensionless data. Limits are eight slots, dimensions 2–12, 16,384 entries and 32,000 source characters.
- `vertex3(g; u,v; pass; T)` carries every slot. Each slot uses a tangent plane and fixed extra axes. Upper slots use the transport matrix, lower slots its inverse transpose. In the local orthonormal frame `joinSheets` and `subtractSheets` require compatible units and slots, `entry` takes one-based coordinates, and `traceAxes` contracts two distinct equal-size axes using the orthonormal metric for same variance. Standard three-component operations require dimensionless inputs.
- `seamAt(h; s,t; T; a,b,c,d)` identifies the current exit with the target entry by a row-major orthogonal matrix in the two local orthonormal frames. Use pass to reach the exit first and another pass to continue. Chain any number within the declaration and integration budgets. The user supplies the identification. Orthogonality is checked at that point. Smoothness on overlaps and global consistency are separate obligations.

Use [crossEdge](Atlas.md#networks-across-painted-charts) for routed networks on painted or sculpted patches.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.28.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
