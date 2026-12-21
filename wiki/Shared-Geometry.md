# Shared geometry and typed ports

[Open Geodesic Atlas](https://nemonesciat.github.io/Tensor-Space/shared-093.html#geodesicAtlas). Choose **Link Gluing** to give both editors the same disk centers and radius. Edits work in either direction. Gluing retains its own formulas. Atlas retains the point tensor, probe, seam switches and target. Both programs must use the same surface. A torus and sphere have equal dimension but different geometries.

- **Pin** remembers the current disk revision in Gluing. Its geometry is read-only while Atlas moves. The field formulas remain editable.
- **Detach** makes Gluing geometry independently editable. **Link** adopts the current Atlas geometry again.
- **Copy example** starts a separate gluing experiment with sample formulas and a copy of the disks. Undo returns to the previous state.
- Project save retains both applied programs, link state and probe location. An exported .tsr is a portable snapshot. A point value alone cannot supply a field.

## Reproduce a disk transfer

```sh
tsr ports examples/geodesic-atlas-1.tsr
tsr link-disks examples/geodesic-atlas-1.tsr examples/glue-fields-1.tsr > linked.tsr
tsr glue-fields linked.tsr
tsr ir linked.tsr
```

The first file supplies the geometry. The second supplies the receiving program. The command writes complete source on standard output. Reversing the two arguments updates Atlas instead. Use examples/geodesic-atlas-2.tsr with the first sphere example to check that mismatched surfaces are rejected.

## Contract

geometryIR emits tensorscript/geometry-ports/1 with the original source and derived geometry. readGeometryIR reconstructs the interface and rejects altered metadata. Ordinary mathematical IR v1 remains unchanged. requirePort compares kind, named space, dimension, surface, coefficient domain, frame, units, ordered variance, base point and labeled axes where applicable. linkDisks validates both ends. sampleSection resolves a field in its domain and returns components with their point in the common east–north frame. At a pole the frame convention is arbitrary for these isotropic values. A normal-frame value requires an explicit change of basis.

Disks have ordered centers A, B and C in radians and a common open radius. Field restrictions are polynomial endomorphisms. The grid is a real-valued sample array indexed by y then x. Evidence concerns coefficient comparisons with numerical disk geometry. Sharing disks carries no inference that fields agree, that point data extend globally or that a proof survives a change of geometry.

See [Atlas](Geodesic-Atlas.md) and [Gluing](Tensor-Gluing.md) for the underlying mathematics.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.50.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
