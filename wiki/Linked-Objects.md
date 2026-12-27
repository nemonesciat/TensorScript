# Linked objects and observation costs

[Open linked views](https://nemonesciat.github.io/Tensor-Space/linked-111.html) · [Example input](https://github.com/nemonesciat/TensorScript/blob/main/examples/area.observation.json)

## Identity and evidence

A Workbench selection follows a live object. Pinning fixes its project identity while allowing values to change. A missing identity must not silently bind to a new tensor with the same name. The observation file freezes the evaluated values, dimensions and row choices. Recompute after edits. Its ID is a reference label, with no independent guarantee of provenance.

Run `tsr observe-tensor examples/area.observation.json` for JSON and `tsr observe-lean examples/area.observation.json` for Lean. Import observeTensor and observationLean from src/observation.ts. The input fields are id, name, shape, values and optional rows. Use finite row-major numbers with at most eight axes, 16384 entries and a final axis of at most 32. Flatten leading axes into one-based rows. Offsets in the report are zero-based.

## Two routes to one number

Take rows a and b in the displayed component frame. The Gram determinant (a·a)(b·b) − (a·b)² equals the sum over i < j of (aᵢbⱼ − aⱼbᵢ)². In an orthonormal Euclidean frame this gives squared area. For arbitrary arrays the statement concerns component lists with the ordinary dot product. A single row uses the sum of squares. No metric or physical units are inferred.

Numbers are the stored binary64 values. The implementation clears a common power-of-two denominator D. Divide the integer area numerator by D⁴ or the single-row numerator by D². Lean checks closed integer equalities. It does not verify the original symbolic expression, conversion, universal identity or operation counts.

## Reading the cost table

Count distinct source entries accessed, scalar products of two numbers, and additions including subtraction. A square costs one multiplication. For n columns, Gram uses 3n + 2 multiplications and 3n − 2 additions. With m = n(n−1)/2 pairs, minors use 3m multiplications and m + max(0,m−1) additions. Empty sums are free. Ignore conversion, bit lengths, copying, data routing and verification. These are two specified circuits, with no minimality or timing claim.

The [instrument-cost research note](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/blob/main/notes/visibility/instrument-cost.md) motivates keeping the observer visible. Its additive lower bounds are not being applied to these polynomial calculations.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
