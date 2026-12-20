# Manifold construction studio

[Open the studio](https://nemonesciat.github.io/Tensor-Space/atlas-064.html#atlas) · [Run the example](https://github.com/nemonesciat/TensorScript/blob/main/examples/atlas.tsr) with `node src/cli.mjs geometry examples/atlas.tsr`.

## Build an atlas

Each tile is a copy of $[-1,1]^2$ with coordinates $(u,v)$. East and west fix $u$ and use $t=v$. North and south fix $v$ and use $t=u$. Identify two open edges by $t' = s t$ with $s=1$ or $-1$. Unpaired edges remain boundaries. Corners are excluded from transport. Arbitrary vertex identifications may produce singularities, and the studio makes no claim of smoothness at those vertices.

## Paint lengths

[painted](Frames.md#painted) takes a frame, a sample pair and up to five rows of center coordinates, radius and signed strength. Empty paint gives the Euclidean metric. Write

$$
g=e^{2f}(du^2+dv^2),\qquad
f=[(1-u^2)(1-v^2)]^3\sum_i h_i\exp(-\|p-c_i\|^2/r_i^2).
$$

Positive paint increases lengths and negative paint decreases them. This intrinsic metric does not prescribe an embedding. The cubic envelope makes $f$ and its derivatives through order two vanish along each edge. The metric is therefore compatible up to second order across the rigid joins. Try [gaussian](Frames.md#gaussian) or [connection](Frames.md#connection) at the sample.

Alternatively, use a [sculpted graph](Sculptor.md) on any patch. It has the same edge compatibility.

## Carry a tensor across an edge

1. Start [along](Frames.md#along) at the painted metric sample. Keep every control pair within the square.
2. [stitch](Frames.md#stitch) reads that path and the next painted metric. It checks the exit and arrival coordinates. Its Jacobian J sends the outward normal to the inward normal and the increasing edge tangent to s times its counterpart.
3. If P and Q are the two path transports, use [compose2](Frames.md#compose2) twice for $M=QJP$. It checks intermediate frames. The user supplies the order and base points for general compositions.
4. [reframe](Frames.md#reframe) sends $x$ to $Mx$, a covector to $M^{-T}a$ and a mixed tensor to $MTM^{-1}$. Compare the pairing and trace before and after crossing. The Euclidean length of the coordinate vector can change even as metric length stays constant.

The route uses numerical Levi-Civita transport. Refine the step count to check drift. The seam changes coordinates exactly up to floating-point arithmetic. The project stores the editable atlas. A script replays the chosen route. A schematic stores endpoint maps.

## Networks across painted charts

[Open the atlas network workshop](https://nemonesciat.github.io/Tensor-Space/atlas-network-068.html#atlasNetwork) or [run the two-route example](https://github.com/nemonesciat/TensorScript/blob/main/examples/atlas-network.tsr).

`upper = crossEdge(seed; gB; E,S,-1,0.4; 48)` starts at the site of seed. It integrates along a straight chart segment to the east edge at (1,0.4), then enters the south edge of gB at (−0.4,−1). The sign reverses the edge parameter. The outward normal maps to the inward normal. Upper and lower slots use the orthogonal frame identification and its inverse transpose. Additional axes stay fixed. The result is located at the entry. Continue with another crossEdge or use vertex3 to reach the destination.

Both metrics must be painted or sculpted squares with Euclidean rims. Each metric name identifies a patch. Repeated uses of an edge must agree on its partner and sign, including reverse crossings. Self-gluing uses distinct edges. Use a parameter strictly between −1 and 1. Steps default to 24 and range from 4 to 128 within the 4096-step program budget. The checks cover used edge pairs. They do not certify regularity at corners.

To isolate the effect of paint, keep all joins and paths fixed and remove the brush parameters from painted. Compare the final norm. In Tensor Space, Flat atlas also removes sculpted heights. Diagram exports record the patch metrics and the actual crossings. Save the project to preserve the editable topology and placement.

## Living atlas

[Explore in 3D](https://nemonesciat.github.io/Tensor-Space/living-069.html#livingAtlas) or [run the sample](https://github.com/nemonesciat/TensorScript/blob/main/examples/living-atlas.tsr).

`mid = wireAt(seed; 1,0.4; 24,48)` returns a located tensor halfway along the straight chart segment from seed to (1,0.4). The index runs from zero to the stated step count inclusive. Use 4–128 steps. The integrator checks the full segment and charges its full step count. This gives the same RK4 grid as an ordinary wire. Each sample uses the local orthonormal frame, with upper and lower slots transported separately. You can feed it into subsequent vertices.

Use crossEdge to change charts. To inspect the approach, sample from the original input to the exit. To inspect the departure, sample from the crossEdge result to the next waypoint. The 3D folding and paint relief are display choices. Transport uses the metric in the program. Playback follows computational stages with equal time per segment within a wire. It represents neither elapsed physical time nor arc length.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.28.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
