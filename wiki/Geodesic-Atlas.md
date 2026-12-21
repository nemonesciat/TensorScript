# Geodesic Atlas and Cut Locus Laboratory

[Open the interactive atlas](https://nemonesciat.github.io/Tensor-Space/atlas-091.html#geodesicAtlas) or run `tsr geodesic-atlas examples/geodesic-atlas-1.tsr`. Move the probe into the common overlap. Cut AC to force the path through B. Then cut BC and see why the result disappears.

```text
geodesicAtlas Globe
surface = sphere
A = -1,-0.35
B = 0.1,0.9
C = 1,-0.4
probe = 0.15,0.12
radius = 1.65
seams = AB,BC,AC
tensor = 2,1,0,1
target = auto
```

## Coordinates and shortest paths

Use sphere for a unit sphere in longitude and latitude or torus for a flat square torus with period 2π on both axes. All angles are radians in [−π,π], with latitude restricted to [−π/2,π/2]. A, B and C are centers of open normal disks of common radius at most π. Each chart reports shortest initial vectors to the probe even when outside the chosen disk. Only regular disks containing the probe participate in stitching.

On the sphere, every direction at length π reaches the antipode. On the torus, reduce both components modulo 2π and keep both signs at a half-period tie. There are two shortest paths along a cut line and four at the corner, although the exponential differential stays regular. A cut point need not be conjugate. The torus display identifies opposite sides and the sphere display collapses each polar edge to a point.

## Resolving a tensor

The chart frame F at the probe is the differential of exp written in a common orthonormal basis. On the sphere it carries the radial unit direction to the terminal velocity and scales the perpendicular direction by sin(r)/r. On the flat torus the frame is the identity.

For enabled seams AB, BC and AC the component map from A to B is J_AB = F_B⁻¹ F_A. The two-step composite J = J_BC J_AB must equal J_AC when all three exist. The output `closure` is their largest absolute entry difference, or null if only one or no route exists. Set seams to none to disconnect all charts.

The four row-major entries of tensor specify a tangent endomorphism at the probe in A. In C its required components are T_C = J T_A J⁻¹. Trace and determinant survive. Set target to auto to derive the image, or supply four entries to compare an independent tensor in C. The Conflict example preserves both invariants but fails the specified transition. The absolute tolerance is 10⁻⁸. Inspect result.compatible before using the candidate. A missing route returns a null result. Numerical checks near singular charts can be ill-conditioned.

## Scope and replay

`atlasPlan` parses settings, `atlasSource` serializes them, and `geodesicAtlas` computes paths, transitions and the comparison. `tsr ir` records the plan. The visual lab exports source and a numerical report. Cutting disables a chart identification in the experiment. The two underlying surfaces are fixed. Checking one fiber does not prove a global tensor field glues on every overlap, perform Ricci surgery or certify a theorem.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.50.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
