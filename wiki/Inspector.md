# Local Geometry Inspector

[Open the inspector](https://nemonesciat.github.io/Tensor-Space/inspector-088.html#inspector). Compare the same component at several points. Start with the wave, then change the order from 2 to 3. At the crest the cubic term vanishes. At the zero crossing it matters. Switch the plane to x,z to see exponential damping.

```inspection
inspect Wave(x,y,z)
shape = 2,2
field = sin(x+y)*exp(-z); x*y; x*y; cos(x-y)+z^2
component = 1
axes = x,y
order = 3
radius = 0.75
A = probe(0,0,0)
B = probe(1.5707963267948966,0,0)
C = probe(0,0,1)
```

Use `tsr inspect examples/inspect-wave.tsr` to return all tensor components at each center, the selected component's Taylor coefficients, per-order errors and the comparison grid. The math IR stores the validated plan and source for replay. Use `examples/inspect-mixed.tsr` to test polynomial reproduction.

For comparisons in one tangent space, see [covariant Taylor expansions](Covariant-Taylor.md).

## Source in order

- `inspect Name(x,y,z)` declares two to eight distinct real coordinates. The functions sin, cos, exp and the constant pi are reserved.
- `shape` is scalar or up to eight comma-separated positive slot sizes. Use up to 64 components in row-major order, with the last slot varying fastest.
- `field` lists component expressions separated by semicolons. Each accepts up to 512 tokens. Use explicit multiplication, parentheses, division, integer powers −32 through 32, decimals, sin, cos, exp and pi. Parenthesize a composite base before exponentiation.
- `component` is a one-based flat position. These are fixed-frame component arrays. Shape alone specifies neither variance nor a connection.
- `axes` chooses two distinct input coordinates. All other coordinates stay at each probe's own values.
- `order` is the maximum total degree from 0 through 6. `radius` sets the common square half-width from 0.0001 to 10.
- Give one to four uniquely named probes with one coordinate per variable, each from −1000 to 1000.

## How the comparison works

Write h and k for displacements along the chosen axes. Entry (i,j) multiplies hⁱ kʲ and equals the mixed partial derivative divided by i! j!. Truncated power series propagate these coefficients through products and function composition. For example, x²y² contributes coefficient 1 to h²k² at the origin. Its corresponding mixed derivative is 4.

The 17 × 17 grid includes the center and edges. Each residual is the component value minus the polynomial value. Each reported error is the largest absolute residual on this grid at that order. Shared color scales permit comparisons across probes. Calculations use floating point. A small sampled error does not establish a uniform bound or convergence. Poles between samples can escape detection. Shrink the radius and compare successive orders.

These are ordinary coordinate expansions. Use [local Jacobians](Neighborhoods.md) for the rank of a three-component map and [connections](Connections.md) for covariant derivatives.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.49.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
