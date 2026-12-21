# Studio views and tensor types

[Open Studio](https://nemonesciat.github.io/Tensor-Space/studio-094.html#studio). Select an object in the left list. Editors set to Follow use that selection. Pin a pane by choosing a specific object. A pin follows edits to that named object in its Workbench scope. It is not a frozen numerical copy.

## Inspect a typed tensor

Run `tsr views examples/typed-slots.tsr`. Each geometry program result reports its original ordered slots, coordinate names, orientation, units, shape and available component plane. The geometry field is null for an available 3D action and otherwise gives the reason it is unavailable. A coordinate declaration by itself does not certify a Euclidean frame.

## Presentation contract

viewPlan checks a shape against the component count. It accepts scalar, vector, covector, map, tensor and array descriptions. Workbench vectors and maps in its standard orthonormal three-dimensional frame can display geometry. A covector needs a metric to raise its index. A square array needs an explicit interpretation as a map. A projection requires its own mathematical operation.

tensorViews retains slot data from a TensorScript coordinate tensor. readTensorViews regenerates metadata to reject changed declarations. componentPlane fixes one-based leading indices and returns the last two axes and the zero-based offset into row-major data. Vectors have one row. A scalar has one cell. A plane is a selection of entries, with no contraction, change of frame or summation.

Editor choices, split ratios and cameras belong to Tensor Space projects. They do not change tensor values or proof status. [Shared geometry](Shared-Geometry.md) explains the separate Atlas and Gluing disk link.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.51.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
