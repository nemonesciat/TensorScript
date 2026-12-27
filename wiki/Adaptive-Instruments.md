# Adaptive Observer and Instrument Laboratory

[Open the lab](https://nemonesciat.github.io/Tensor-Space/instrument-113.html) · [Input model](Observation-Laboratory.md)

Run `tsr instrument examples/symmetry.instrument.json`. Import `compareInstruments` and `symmetryGates` from src/instrument.ts. The JSON uses the Observation Laboratory values, quantity, optional levels and costs. Every policy starts with an empty read cache. The full input is used for replay and validation.

## Wire an instrument

Start at gate 0 in the **gates** array. Each gate has a row-major **cell** from 0 to 8 and two destinations **zero** and **nonzero**. Each destination is a later gate number, the string **stop**, or **auto**. Use up to 31 gates. The graphical editor numbers gates from 1. Forward edges allow sharing suffixes and guarantee termination.

**Stop** asks whether the quantity is determined by this path's readings. A decoder may use the full path history even after paths merge. **Auto** finishes with the minimum conditional mean cost policy. Each cell is charged once per run. Repeated tests read the cache. Automatic and fixed strategies also use only public data and the current path's observations to choose reads.

## Interpret the comparison

One report per strategy shows the sample answer and trace, mean and worst read price over 512 equally likely matrices, and unresolved input count. A failed stop has two distinct compatible answers. A successful sample alone cannot validate a circuit. Compare only complete strategies as solvers. Counts exclude setup, decoding, branching, storage and arithmetic. No claim about general circuit size or physical energy follows.

The symmetry example checks three mirrored pairs. On binary inputs with unit prices it spends 2 reads on the first pair, reaches the second half the time and the third a quarter of the time. Its mean cost is 3.5 and worst cost 6. A fixed mask always costs 6.

## Why the benchmarks are exact

At a partial observation, the remaining inputs form a product of independent binary choices. Constant answers require no further reads. Otherwise consider each unread coordinate whose single flip can change an answer in this subcube. A coordinate with no such flip is independent of the result, so either subtree of a test of that coordinate can serve both branches. Positive prices make rereads unnecessary.

For each eligible coordinate add its price to the average of its two child optima for the uniform mean problem, or to their maximum for the worst case. Minimize over coordinates, breaking ties by lowest offset. Induction on the remaining coordinates proves both recurrences. The implementation caches partial states and replays both policies on every input. Their other objective can differ even when both meet the same worst bound.

These are exact finite decision-tree calculations within the stated model. They do not certify unrestricted tensors or provide a Lean proof.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
