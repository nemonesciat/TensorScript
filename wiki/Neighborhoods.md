# Intersections and local Jacobians

[Open the intersection laboratory](https://nemonesciat.github.io/Tensor-Space/intersections-087.html#intersections). Gold curves trace coincident images of separate material points. Select a curve and switch sheets to compare the two local views. Continue playback to follow that material point as it leaves the crossing. The local camera follows the tangent frame.

```local
local Crossing
map = eversion(0.5)
point = probe(90,24.469800520702194)
radius = 0.02
```

Run `tsr local examples/local-crossing.tsr`. The JSON contains the patch and sampled crossing arcs. Each crossing records two material coordinate pairs in degrees, a common position and the distance between their computed images. IR stores the replay inputs. The [eversion article](Topology.md) explains the underlying parametrization.

For higher orders and simultaneous probes use the [Local Geometry Inspector](Inspector.md).

## Compare with a singularity

```local
local Fold
map = field(x;y^2;0)
point = probe(0,0)
radius = 0.25
```

In `field(X;Y;Z)`, give three scalar expressions in x,y separated by semicolons. Use explicit multiplication, integer powers, sin, cos, exp and pi. Each expression may have up to 160 characters. Field coordinates range from −1000 to 1000. At the origin the fold loses one derivative direction. Move the probe to (0,1) to recover rank two. A field may also represent three selected tensor components in a fixed basis.

## What the numbers mean

The two columns u,v of J are derivatives along the two input directions. Field derivatives use second-order jets. Sphere derivatives use centered differences along reference east and north. The patch samples a 13 × 13 square of offsets h with half-width `radius` from 0.0001 to 1. Sphere offsets are radians in the reference tangent plane, mapped back by the unit sphere exponential map. Longitude and latitude limits match the topology program.

The grid contains F(p+h) − F(p) in output coordinates. The reported error is the largest sampled norm of F(p+h) − F(p) − Jh. The area ratio is the product of singular values. A zero largest singular value gives rank zero. A smallest value at most 10⁻⁸ times the largest gives numerical rank one. This is a pointwise diagnostic. Sampling cannot certify regularity over an entire patch.

## Crossing construction

In the ruled stage write two longitudes as m ± d. With S = sin(2m), equating the first two coordinates gives h± = p cos(2m) ± tan(d)(pS − t). Equating the third gives cos²(d) = (pS − t)(S + qt)/(2p − tS). Here qt denotes q times t. At halfway two coincident pairs of rulings also contribute. Evaluate both preimages through the full inversion before displaying the result.

Arcs are sampling intervals, not counts of connected components. The method omits isolated contacts, limiting pole pairs and degenerate endpoints. It is specific to the Bednorz eversion. General field programs return an empty arc list because they only analyze the differential.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
