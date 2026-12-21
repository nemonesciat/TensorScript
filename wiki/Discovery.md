# Parameter discovery

[Open the studio](https://nemonesciat.github.io/Tensor-Space/discover-080.html#discovery) · [Example scan](https://github.com/nemonesciat/TensorScript/blob/main/examples/rank-symmetry.json) · [Source](https://github.com/nemonesciat/TensorScript/blob/main/src/discovery.ts)

Run `node src/cli.mjs discover examples/rank-symmetry.json` for a JSON table. This operates on [live graphs](Live-Labs.md). The separate sweep command specializes dimensions in typed programs.

## A checkable example

```live
p = scalar(0)
A = matrix(p,1,0,p,2,0,0,0,1)
```

Change p.1, the first input of p, from −2 to 2. Expansion of the determinant gives 2p − p = p. At zero the first column vanishes and the other columns are independent. Rank is therefore two there and three elsewhere. Symmetry requires the two off-diagonal entries 1 and p to coincide. Its unique location is p = 1. These algebraic arguments hold independently of sampling.

## Scan contract

- **checkScan** validates source, target, parameter, clock, start, end, count and tolerance. Use 3–501 evenly spaced samples including endpoints. The clock is in [−2,2]. Literal ranges are bounded by ±10⁶. Tolerance is between 10⁻¹⁴ and 0.01.
- **parameterSource** changes one literal numeric input using a one-based port such as Metric.2. A t sweep keeps source fixed and changes the clock. Recurrent graphs snap to their 25 ticks. Input sweeps hold the requested clock fixed.
- **discover** yields samples in order. Its optional evaluator returns a flat value array and an optional matrix shape. Workbench supplies its own evaluator for richer syntax, including sheets. Standalone replay requires live-compatible source. A bad sample produces a diagnostic and breaks the comparison across that gap.
- **observe** reports Euclidean component norm, scalar values, and matrix statistics for shapes up to 32 × 32. Numerical rank counts successive complete pivots greater than the tolerance after division by max(1, largest absolute entry). A square matrix also reports determinant when representable. Symmetry and skew symmetry test the largest absolute entry of the normalized difference or sum with the transpose. Orthogonality tests the unscaled Gram residual against identity in the Euclidean basis. These component tests presume compatible coordinate axes.
- **refineScan** returns a 101-point scan around an index. Set the third argument to true to resample only the preceding interval. **scanCsv** writes the readings and transition labels.

A transition compares neighboring valid samples. The first sample establishes the baseline. A determinant sign change brackets a root only under continuity. Even-multiplicity roots and isolated symmetries can escape an entire grid. Refine and check independently before inferring a law.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.49.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
