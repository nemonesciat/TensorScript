# Draw a path and measure curvature

[Open the Path Laboratory](https://nemonesciat.github.io/Tensor-Space/paths-063.html#paths) or [start the shrinking-loop experiment](https://nemonesciat.github.io/Tensor-Space/paths-063.html#curvatureProbe). Run [path.tsr](https://github.com/nemonesciat/TensorScript/blob/main/examples/path.tsr) with `node src/cli.mjs geometry examples/path.tsr`.

## A path is a program

[along](Frames.md#along) reads a metric name, an integer step count and a sequence of coordinate pairs separated by semicolons. Start with the metric sample. Each subsequent triple gives an outgoing control, an incoming control and an endpoint. A straight segment uses controls at one third and two thirds of the chord. Reverse the full point list and move the metric sample to the new start to reverse transport. To concatenate paths at a shared endpoint, omit the second copy of that endpoint.

For the velocity of each cubic segment the engine integrates $P'=-\Gamma_i\dot x^iP$ with $P(0)=I$. It carries the final matrix into the next segment, recomputing velocity at corners. [reframe](Frames.md#reframe) applies P to vectors, its inverse transpose to covectors and the corresponding factor to every tensor slot. For two paths with equal endpoints the arrival vectors can be compared directly in the final chart. The matrix for the return along B after A is $P_B^{-1}P_A$.

## A local instrument

For a closed curve, let $g_0$ be the metric at the first anchor and $w=P e_1$. [loopAngle](Frames.md#loopangle) measures the principal signed rotation in coordinate orientation by

$$
\theta=\operatorname{atan2}\left(\sqrt{\det g_0}\,w^2, g_0(e_1,w)\right).
$$

[tangentArea](Frames.md#tangentarea) uses the metric frozen at the anchor,

$$
A_0=\tfrac12\sqrt{\det g_0}\oint (u\,dv-v\,du).
$$

The cubic line integral uses three Gauss nodes per segment. The polynomial integrand has degree at most five. This area approximates intrinsic area locally. [loopK](Frames.md#loopk) returns $\theta/A_0$. Shrink all displacements from the anchor by the same positive factor. For a regular smooth metric and a simple loop of nonzero signed area the ratio tends to Gaussian curvature. [gaussian](Frames.md#gaussian) separately contracts the metric-derived Riemann tensor to obtain half the scalar curvature in dimension two. Both calculations use floating point and share the metric input.

## A check by hand

On the unit sphere with longitude u and latitude v, the example traces a square from the equator with side h = 0.3. Its intrinsic area and rotation are $h\sin h$. Its tangent area is $h^2$. The ratio $\sin h/h$ starts near 0.98507 and approaches 1. Reverse the path to negate both signed measurements.

## When to distrust the result

Work inside one regular two-dimensional Riemannian chart. There is no seam identification here. Use [holonomy](Holonomy.md) for signed periodic joins. Self-intersections count with signed multiplicity. Nearly cancelling loops can be unstable. The principal angle wraps at π and tiny loops lose precision. Refine the integration step count independently of shrinking the geometry. Neither agreement with the metric nor a small drift bound proves convergence.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.29.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
