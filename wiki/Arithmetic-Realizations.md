# Arithmetic realizations

[Program](https://github.com/nemonesciat/TensorScript/blob/main/examples/realization.thm) · [Generated Lean](https://github.com/nemonesciat/TensorScript/blob/main/lean/Realization.lean) · [Paper XXXV](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/blob/main/notes/visibility/paper-xxxv-realizations.pdf) · [Finite simulation in Lean](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/blob/main/lean/ATG/RoundedDynamics.lean)

What changes when we round between two operations? Read a pair as 4x − 3y. Write a value z as (3z, 4z). Reading immediately after writing gives zero, so an exact centered update that uses only this readout and writes in this form loses all information by step two.

But duplicating a sign (x,x) preserves it under readout. When the center is a half-grid point, rounding a small nonzero write produces two copies of its sign in centered binary coordinates. A suitable linear map between reading and writing implements an arbitrary finite transition table on an invariant code. In a frame whose first axis reads (4x − 3y)/5, the first coordinate becomes constant in one update and all coordinates in two.

The vanish, duplicate, orthogonal and leakage identities check the algebra, even for noncommuting expressions. The separate ATG proof implements a finite table, integer division and one-step simulation. Norm estimates and the change of quantization frame are proved in the manuscript.

~~~sh
node src/cli.mjs theorem examples/realization.thm
node src/cli.mjs theorem-lean examples/realization.thm > Check.lean
lean Check.lean
~~~

See also [Schedule order](Schedule-Order.md).

## Revision 2 · Enforcing the whole recurrent graph

With offsets, constantSecond leaves a bias but no input dependence. The errorChannel theorem says exactly how a write error reenters the next score. Rounding occurs before the cancellation. It preserves a decision about the sign of the write. It cannot recover an already erased state.

For a threshold controller, one reset bit suffices to funnel every finite grid trajectory into the intended code. Empty inputs choose a default. Multiple active labels raise the bit. A raised bit forces the default on the next step. [ATG.Entire](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/blob/main/lean/ATG/Entire.lean) verifies the Boolean controller. The lattice trapping argument and the unbounded-tape construction are written proofs in the paper.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
