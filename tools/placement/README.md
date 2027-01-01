# Experiment XXII · CPU and GPU placement

[Results](https://github.com/nemonesciat/TensorScript/wiki/Tensor-Experiment-XXII) · [Chapter 4](../../MANUAL-III.md#4-where-should-a-tensor-calculation-cross-a-device-boundary) · [Original measurement contract](protocol.md)

## Replay without a GPU

From the repository root with Node 24, run `node tools/placement/score.mjs`. Use `--json` to include individual workloads and plans. Run `node tools/placement/traffic.mjs` to inspect the separate receive-rate experiment. Each row of `shapes.json` gives input, intermediate and output widths followed by the common column count. Row numbers start at zero. `answers.jsonl` contains two Qwen letters per row. `clean.jsonl` contains one calibration record per shape and 180 timed blocks. Each block includes elapsed seconds, calls, and the change in the cumulative GPU energy counter in millijoules. The empty receive arrays are deliberate.

For each shape and plan divide each block's duration and energy by its own invocation count. Take the median across five rounds separately for each metric, then sum over the twelve shapes. This weights each shape once. Report round totals separately to show variability. The fastest and lowest-energy choices in hindsight use the measured medians, so their scores are optimistic references. Replay verifies the data layout and recomputes selections. Reproducing the numerical output comparisons requires executing the benchmark.

## Hardware procedure

For a fresh run copy `bench.py`, `receive.py` and `shapes.json` to a new empty directory. Run from that directory with Windows Python 3.12, NumPy 2.6.0 with OpenBLAS, CUDA 13.5, cuBLAS 13 and an NVIDIA driver exposing NVML. The script expects the CUDA_PATH environment variable, a single NVIDIA GPU, and the Windows CUDA bin/x64 layout. Use an otherwise idle machine. Total measurement time is several minutes.

```sh
python -I bench.py --check
python -I bench.py
python -I receive.py
```

The check compares every result with an int32 reference. The main pass repeats the check and times each cut after a warm-up. It uses pinned Fortran-order arrays, preallocated device buffers, one host BLAS thread, FP32 SGEMM and a final device synchronization. Each block repeatedly processes the same data. Weights, buffers, compilation, data generation, validation and inference are outside timed blocks. C copies a CPU result to the GPU. No result download is needed by the task. The input, intermediate and output buffers are distinct. The measurements apply to this synchronous Python harness, with call overhead and any cache reuse it permits.

The separate calibration runs four warm-ups and nine five-call batches per primitive, then takes the median per call. Each GPU multiplication is individually synchronized for calibration. Observed per-call microseconds are rounded to integer nanoseconds for the planner. The reported calibration time includes those measurements. Calibration is shape specific and must be repeated when the execution environment changes.

### Counter protocol amendment

During the first run the in-loop receive query took about 31 ms per read in a spot check. This overwhelmed many individual matrix calls. The original run completed but its timings and energy deltas are excluded in full. `bench.py --poll` reproduces that diagnostic mode. The replacement run keeps the order and seed and reads energy only at block boundaries. The counter covers the whole GPU and includes background workloads.

For an independent traffic diagnostic, `receive.py` starts a separate sampler and runs all paths again in shuffled order, interleaving no-work intervals. It records GPU-wide receive rates in NVML KB/s. The first 80 ms and last 30 ms of each interval are excluded from the samples. Six of the 36 active intervals averaged below the matching idle rate. Treat the counter comparison as inconclusive. Raw timestamps are only used locally to align the two processes. The interval records are in `rates.json`. Multiplying the mean sample by interval seconds per call estimates gross received KB per call. A separate estimate subtracts the matched idle rate before multiplying. Background variation and driver interference can swamp small transfers. Do not interpret these estimates as process-specific counts. Upload sizes follow exactly from the CUDA copy lengths. Internal DRAM counters were unavailable.

## Model decisions

An isolated CPU instance of Qwen4-35B-A3B IQ2_XS with the Repair LoRA ran before calibration. Greedy decoding, 512-token context, seed 2222, no thinking, slot cleared for each request, grammar ABC, cap 16 tokens. Each shape had one time prompt and one byte prompt. For even IDs the time prompt came first. The first shape used the following wording.

```
Windows RTX 4070, one CPU BLAS thread, FP32. Host input X (8 by 512). Fixed weights V (128 by 8) and U (1024 by 128) available on both. Output U(VX) must end on GPU. Repeated runs with pinned buffers, one synchronous upload.
A upload X, both products on GPU.
B CPU computes VX, upload VX, GPU multiplies U.
C CPU computes both, upload result.
Which plan will run fastest including computation, transfer and synchronization? Reply A, B or C only.
```

For payload the question was “Which plan minimizes bytes uploaded?” No measured timings, power data or candidate prices were supplied to the model.
