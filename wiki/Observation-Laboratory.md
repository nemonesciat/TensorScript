# Observation Laboratory

[Open the experiment](https://nemonesciat.github.io/Tensor-Space/observe-112.html) · [Linked objects](Linked-Objects.md)

Run `tsr reconstruct examples/symmetry.observer.json` or import `reconstruct` from src/reconstruct.ts. Select the symmetric test and reveal entries (1,2) and (2,1) of the shear example. One disagreement certifies false. Certifying true on a binary symmetric input takes all six off-diagonal entries.

## Contract

Supply nine row-major **values**, distinct zero-based **visible** offsets, and a **quantity**. Each entry independently takes zero or its public nonzero **levels** entry. These nine finite binary64 levels default to ones. Optional **costs** are nine integer read prices from 1 to 1000, also defaulting to ones. A linked import builds levels from the nonzero entries and uses one at zeros. Knowing these levels is a strong promise. The experiment hides the choice between zero and the declared level.

Choose trace, determinant, symmetric, norm2 (sum of squares of all components), or area2 (squared area of rows one and two in the ordinary Euclidean frame). Answers are exact strings for the stored binary values. A null answer comes with two compatible completions giving different answers.

## Evidence and cost

Enumerate all 512 possibilities. Filter by visible entries. A single surviving answer establishes sufficiency within this family. For a fixed observer, an entry is necessary exactly when a one-entry flip can change the quantity somewhere. Flipping irrelevant coordinates one at a time proves the remaining set suffices on this product domain.

The additional field gives a cheapest completion certificate for this specific input. Every alternative yielding another answer must differ in a read position. Exhaustive subset search minimizes the added price. This hindsight computation has access to the full sample.

The next field uses only surviving candidates and public data. It first discards entries whose single flip cannot change any surviving answer. Among the rest it greedily maximizes the number of differently answered pairs separated per unit price, breaking ties by offset. No adaptive optimality claim is made. The spent field prices the currently visible mask. Computation, acquisition of levels, hidden oracle access for analysis, memory and verification are excluded. See the [instrument cost note](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/blob/main/notes/visibility/instrument-cost.md).

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
