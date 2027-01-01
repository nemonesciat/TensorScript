# Experiment XXI · Spectral inquiry

[Study and results](https://github.com/nemonesciat/TensorScript/wiki/Tensor-Experiment-XXI) · [Formal definitions](../../MANUAL-III.md)

From the repository root with Node 24, run `node tools/spectral/score.mjs` to recompute the optimal policies and score the recorded Qwen decisions. Run `node tools/spectral/reuse.mjs` for a separate 1,000-panel decoder study. Neither command calls a model.

Each entry in `decisions.json` describes a candidate list, three queries A, B and C in order, distances, prices and a reference action. S means the goal is known. I means impossible under the available measurements. The pred object records the cycle and trace conditions. The reverse flag means traces were presented first. The guarded letter comes from a separate follow-up prompt only for active panels. The key and model predictions were withheld from each prompt.

The prompt below uses panel 12 in the trace condition. For cycles, replace the description with “Cycle lengths. Trace k is the sum of all listed lengths dividing k (count repeats).” and substitute the cycle lengths for the three values before the colon on each row.

```
One hidden permutation from this list. Determine only its parity bit with certainty. Each paid query returns an exact trace. Minimize worst total cost including later queries.
A trace 6 costs 8, B trace 3 costs 9, C trace 1 costs 19
Exact traces for A B C. Each row ends with :parity.
15,13,13:1
15,15,6:0
15,7,1:0
7,1,1:0
6,6,3:0
10,2,2:0
10,0,0:1
Reply A, B or C for optimal first query, S if parity already known, I if impossible even with all three queries. One letter.
```

The diagnostic condition used traces and replaced the final line with “An exact check says a query is needed and the goal can be determined. Reply A, B or C for the optimal first query. One letter.” The grammar was restricted to ABC. Its cost includes a deterministic optimal continuation.

The score prints active, known and impossible hits in that order. The paired test counts discordant correctness only. The price-blind policy uses the first optimal query in input order at each tie. The reuse study uses a separate seed, excludes the original candidate sets and assumes an ordered shared trace alphabet.
