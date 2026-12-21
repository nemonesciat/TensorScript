# Research notebook · Metric strength

[Open the comparison studio](https://nemonesciat.github.io/Tensor-Space/notebook-079.html#notebook) · [Example notebook](https://github.com/nemonesciat/TensorScript/blob/main/examples/metric-notebook.json) · [Implementation](https://github.com/nemonesciat/TensorScript/blob/main/src/notebook.ts)

The experiment compares two to four copies of the [recurrent metric network](Live-Labs.md). Only the gain varies across runs. The seed, feedback base, lag rule and tick are shared. After the first response the trajectories can diverge, so later differences include the effects of their histories.

## Replay

Run `node src/cli.mjs compare examples/metric-notebook.json` in TensorScript with Node 24. Substitute a saved notebook to replay your current comparison. The JSON result includes the notebook and each run's executable live source and 25 frames. The computation regenerates numerical results from parameters. Preserve the engine revision alongside the file for archival use.

## Read a run

- The wire surface is the metric unit sphere xᵀGx = 1 for the **current** G. The reference circle has Euclidean radius one. The axis parallel to the state has length 1/√det G, with the two transverse lengths equal to one.
- Density √det G multiplies the coordinate volume element. The metric ball's Euclidean volume ratio is its reciprocal.
- Response norm uses the Euclidean norm of the three output coefficients. Residual is ‖Gᵤₛₑd response − memory‖₂. In lag mode the solve uses the preceding metric, starting from identity. A small residual checks the linear solve only.
- At gain zero the determinant stays one. With default settings at tick one, gains 0, 1, 2 and 4 yield determinants about 1, 1.51758, 1.83774 and 2.18616. This numerical model interprets a Paper XIV step as covector coefficients. It makes no stability claim.

## File format and functions

`newNotebook()` creates a tensorscript.metric-notebook/1 document. `readNotebook(input)` validates and copies it. A trial has 2–4 distinct gains in [0,4], three seed coefficients in [−10,10], base 0, 4, 8, 16 or 32, a boolean lag flag and tick 0–24. Each of up to 32 notes records its own trial and up to 500 characters of text. Recall a note to make its trial current before exporting.

`compareMetrics(trial)` returns runs in input order. `metricCsv(runs)` exports one row per gain and tick, including state, response, determinant, density, response norm and residual. CSV excludes the notes and configuration. Save JSON for replay.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.53.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
