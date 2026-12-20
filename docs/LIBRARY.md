# Mathematical library · TensorScript 0.7

In Tensor Space 0.35, choose **Workbench → Labs → TensorScript → Library**. Search by object or formula. Try a worked example, inspect a component, then return to your draft. To use an operator in your own program, declare spaces, insert the import and call it by its short name.

```text
space Plane = 2
import metric.flat(Plane) as lower
import metric.sharp(Plane) as raise
G : Plane -> Plane = matrix(-1,0,0,1)
x : Plane = vector(5,3)
alpha = lower(G,x)
interval = pair(alpha,x)
back = raise(G,alpha)
assert back = x
```

The metric turns (5,3) into the covector (−5,3). Applying this covector to the original vector gives −16. Here the same diagonal table also raises an index because G² = I. In general pass the inverse to sharp. The language stores these tables in map slots for a chosen basis. You are responsible for symmetry, nondegeneracy and supplying the correct inverse. TensorScript currently requires integer components.

See [the eleven additional constructions](DOMAINS.md) for ordered tensors, local arithmetic and finite assertions.

## Find a construction

| Import | What to try |
| --- | --- |
| geometry.leviCivita | [Oriented volume](../examples/volume.tsr) in a positively oriented orthonormal frame. Swap x and y, then repeat a vector. |
| metric.flat, metric.sharp, metric.inner | [Lower and raise](../examples/metric.tsr) and compute a possibly indefinite pairing. |
| dual.pullback | Pull back a covector through a rectangular map, with no metric. |
| forms.wedge | Evaluate a pair of one-forms alternately on two vectors. |
| forms.hodge | Apply the Hodge star twice to a Euclidean planar one-form. |
| forms.exterior | Compute one coordinate component of dα from supplied partial derivatives. |
| forms.coboundary | [Take two discrete derivatives](../examples/triangle.tsr) using oriented incidence matrices. |
| geometry.christoffel | Apply one slice of connection coefficients in a coordinate frame. |
| geometry.covariant | Add the connection contribution to a supplied ordinary derivative. |
| gauge.curvature | [Combine the derivative and commutator terms](../examples/curvature.tsr) for D = ∂ + A. |
| algebra.commutator | Test trace(AB − BA) = 0. |
| arithmetic.memory | Compare aligned and crossed products with the factored expression. |

Christoffel symbols describe a connection in a chosen frame. A Levi-Civita connection would require the torsion-free, metric-compatible choice. Supplying arbitrary coefficients does not enforce those conditions. The three-dimensional Levi-Civita volume form is a different construction.

## Command line

```sh
node src/cli.mjs library
node src/cli.mjs library forms.wedge
node src/cli.mjs library gauge.curvature | node src/cli.mjs check -
node src/cli.mjs debug examples/volume.tsr volume
```

The library is bundled for offline use. Entries are ordinary checked TensorScript functions. JSON records source and expanded operations including the library origin. Opening JSON rechecks the expansion against the installed library. Save the editable definition with the project if you want to keep a local variant. Lean exports cover the concrete checks. General identities need separate proofs.
