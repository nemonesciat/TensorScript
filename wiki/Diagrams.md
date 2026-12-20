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

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.25.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
