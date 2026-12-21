# Studio views and tensor types

[Open Studio](https://nemonesciat.github.io/Tensor-Space/workshop-095.html#studio). Select an object in the left list. Editors set to Follow use that selection. Pin a pane by choosing a specific object. A pin follows edits to that named object in its Workbench scope. It is not a frozen numerical copy.

## Inspect a typed tensor

Run `tsr views examples/typed-slots.tsr`. Each geometry program result reports its original ordered slots, coordinate names, orientation, units, shape and available component plane. The geometry field is null for an available 3D action and otherwise gives the reason it is unavailable. A coordinate declaration by itself does not certify a Euclidean frame.

## Presentation contract

viewPlan checks a shape against the component count. It accepts scalar, vector, covector, map, tensor and array descriptions. Workbench vectors and maps in its standard orthonormal three-dimensional frame can display geometry. A covector needs a metric to raise its index. A square array needs an explicit interpretation as a map. A projection requires its own mathematical operation.

tensorViews retains slot data from a TensorScript coordinate tensor. readTensorViews regenerates metadata to reject changed declarations. componentPlane fixes one-based leading indices and returns the last two axes and the zero-based offset into row-major data. Vectors have one row. A scalar has one cell. A plane is a selection of entries, with no contraction, change of frame or summation.

Editor choices, split ratios and cameras belong to Tensor Space projects. They do not change tensor values or proof status. [Shared geometry](Shared-Geometry.md) explains the separate Atlas and Gluing disk link.

## Disk curvature in the Geometry layout

[Open Geometry](https://nemonesciat.github.io/Tensor-Space/workshop-095.html#geometryStudio). Atlas and Gluing use their last applied programs. Link disks explicitly to share centers and radius. Each program retains its own tensor. Results distinguish a point comparison from regional compatibility. The Curvature editor builds an auxiliary metric from the **Atlas** disks only. Its strength changes the displayed field without rewriting the atlas or changing the metric used by either lab.

Run `tsr disk-curvature examples/geodesic-atlas-1.tsr` or provide a glue-fields program. The default strength is 0.6. The API `diskCurvature(source,strength)` accepts −2 through 2 and returns `sample([x,y])` and `grid(width)` for 4–128 columns. The grid samples cell centers west to east in rows from north to south. Angles are in radians.

For disk radius r, set f = strength × (r/π) × mean(h). On the unit sphere each h is the dot product with the unit center direction. On the flat square torus use (cos(x−a) + cos(y−b))/2 for center (a,b). These smooth modes satisfy Δh = −2h on the sphere and Δh = −h on the torus. For the new metric exp(2f)g the area factor is exp(2f), Gaussian curvature is exp(−2f)(K₀−Δf), and scalar curvature is twice that value. At strength zero K₀ is one on the unit sphere and zero on the torus. Grid sums require the reference area element as well as the area factor. The numerical integral test checks consistency with Gauss–Bonnet.

## Explorer World

[Open the interactive world](https://nemonesciat.github.io/Tensor-Space/wires-097.html#liveWorld). Drag objects from the Workbench list into the world, or click + beside a name. New top-level placements follow the named result. Freeze to keep a numerical copy. Several copies can have different poses and colors. Use Project to save the complete scene. **Export inputs** saves the numerical comparison for `tsr world world.json`. Try `tsr world examples/world.json` in the source checkout.

The `tensorscript/world/1` JSON object contains one input triple and an ordered objects array of up to 24 entries. Each entry declares name, frame `euclidean3`, kind and finite row-major values. A vector (3 entries) is constant. A map (9) acts on the common input u. A bilinear tensor (27, output index first) requires bindAxis = 1, 2 or 3 and evaluates T(eᵢ,u). Its displayed matrix consists of row i from each output slice, matching Workbench bind. No frame is inferred from an arbitrary sheet. The API operations worldSample and worldResults return the effective matrix when applicable, output vector and Euclidean length. Repeated names are allowed and order is preserved.

The mesh shows the image of the unit sphere. The arrow shows the output at the shared probe. Translation, visual rotation, magnification and visibility affect presentation only. Changing the bound axis or the input changes the mathematical observation. Hidden objects remain in the export. These are floating-point computations.

## Live wires

Open [Explorer World](https://nemonesciat.github.io/Tensor-Space/wires-097.html#liveWorld). Choose Wire and pick two linked objects. Two maps A then B create compose(B, A), so A acts first. A map and vector produce apply, two vectors produce add, and a bilinear tensor and vector bind the first input. Use the result's input selectors to change a connection. Placement, rotation and display scale are visual only. Freeze holds a copy. Links resolve by top-level name and kind.

Run `tsr wires examples/wires.json` or substitute an Export wires file. The tensorscript/wires/1 format contains Cartesian numerical inputs and named steps with op and two argument names. The planner wirePlan chooses an operation. runWires checks dependencies, types and cycles and evaluates apply, compose, add, bind, plus and minus. Other expressions become numerical leaves at export time. Save the Workbench source to retain parameter dependence.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
