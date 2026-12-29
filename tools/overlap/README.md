# Can overlap disagreement predict a failed merge?

[TensorScript command](../../wiki/Local-Corrections.md) · [Paired measurements](pairs.jsonl) · [Score replay](score.mjs) · [Previous shared correction](../local-patch/README.md)

Ben Krueger proposed the cohomological question. OpenAI Codex designed the protocol, implemented the experiment and wrote the analysis. This is an exploratory frozen-model experiment.

## Results on 24 fresh calculations

| Branch | Both numbers correct | Repairs | Lost native successes |
|---|---:|---:|---:|
| Native | 6 | 0 | 0 |
| Repeat | 6 | 0 | 0 |
| A | 9 | 4 | 1 |
| B | 8 | 3 | 1 |
| Midpoint | 8 | 2 | 0 |
| Tangent projection | 7 | 1 | 0 |
| Symbolic rewrite | 24 | 18 | 0 |

The matched branches consumed 1,320 prompt tokens per policy before prefix sharing. The separate rewrite control consumed 1,392. Each policy decoded 168 answer tokens. Repeats agreed on every output. Among six native successes the midpoint preserved all six, including one case that both separate edits broke.

Only ten cases were eligible for the prospective test. All seven successes common to both edits survived. All three successes unique to one edit were lost at the midpoint. On 4 × 230 followed by adding two, A gave 920,922 while B gave 423,922 and their midpoint gave 423,920. Thus no loss of a jointly correct answer was observed. The weaker event measures dilution as well as interference.

The centered score ranked a loss higher on 14 of 21 loss–retention pairs (AUROC 0.667), versus 11 of 21 for raw disagreement (0.524). These comparisons reuse ten cases. A post hoc rule scoring multiplication above addition got 16 of 21 with half credit for ties (0.762). Comparing only cases of the same operation gave 2 of 8 for both numeric scores. The pooled difference comes entirely from cross-operation comparisons. There is no reliable evidence here for a useful interference predictor. Do not deploy this score as a gate.

The explicit rewrite is the strongest observed policy on this narrow template. It supplies the problem structure externally. A follow-up should freeze a parser, test unfamiliar wording and include ambiguous and order-sensitive controls. Measure parsing failures and charge the translation budget. For the geometry question, collect more eligible cases within each operation and compare multiple mixing ratios against single-edit attenuation.

## What the score measures

Two candidate recurrent memory edits A and B have the same shape as the current state X. For each layer and head form the scalar

    e[h] = inner_product(A[h] − B[h], X[h]) / norm(X[h])

using Frobenius geometry. All measured recipient heads have positive norm. Regard one layer as two vertices joined by 32 parallel, equally weighted edges, oriented A to B. Allow one scalar adjustment to each vertex, common to all heads in that layer. The image of the coboundary consists exactly of constant edge vectors. There are no faces. The degree-one class therefore has a unique least-norm representative e minus its layer mean. This is a graph calculation on projected comparisons.

TensorScript's overlap mode reports the norm of all centered rows together and the analogous uncentered norm. The squared residual in any row equals the sum of squared pairwise differences divided by the number of heads. For 30 independent layers there are 930 residual dimensions out of 960. The two scores can be very similar. More freedom changes the question. Independent per-head offsets would trivially absorb every disagreement.

The radial coordinates are an explicit choice, not a semantic invariant. In particular, edges here are measurements of two states. They do not exhaust all permitted internal computations. The score is a hypothesis about the decoder. There is no theorem that the decoder must respond to it.

## Protocol fixed before scoring

Use the same local Qwen4-35B-A3B-Uncensored-AD IQ2_XS and unchanged Repair-LoRA with CPU llama.cpp b13710 as the preceding study. Neither model nor adapter is trained. Candidate A uses (3,8) and (2,27). B uses (4,7) and (5,12). Each includes both operand orders and both two-step task families. Each is twice its own average of eight historical symbolic minus prose state contrasts. No sample is shared, though both use the same templates and base model. The host forms the candidates. Qwen did not independently design editing algorithms.

Use 24 new unordered operand pairs distinct from previous panels. For each small operand from 3 to 8, balance operand order and operation, pairing it with three-digit operands such that all outputs have three digits. The two tasks report (a+b,2(a+b)) and (ab,ab+2). Use the [earlier prompt templates](../local-patch/README.md). Save the scores from each recipient before decoding candidate answers.

The six matched branches are native, unmodified repeat, A, B, their midpoint and its tangent projection. The last subtracts the component parallel to each recipient matrix, preserving its squared norm to first order only. No rescaling. Each restores the same prose prefix and consumes the final template token followed by seven greedy tokens. Order is randomized per calculation. A seventh branch uses explicit symbolic assignments with the same seven-token grammar and a different prefix, always last. The prefix preparation in each format uses one shared one-token snapshot request. No answer-dependent routing, external verifier calls or extra attempts.

The primary event is midpoint failure among cases where A or B got the whole trace right. AUROC measures how often a failure has a larger score than a success, with half credit for ties. Both classes are required. Compare raw disagreement. Also count failures where both individual edits succeeded, and any loss of an initially correct answer. The primary event includes dilution of a single working edit. It cannot by itself establish destructive interaction. The two operation breakdowns are descriptive.

## Reproduction and prior work

Run `node tools/overlap/score.mjs` with Node 24 from the repository root. Each row in the public file supplies the prompt parameters, token lengths, generated pairs and 30 pairs of layer mean and centered norm. Pythagoras recovers the raw norm. Full local data were separately checked against pre-decode records and the TensorScript implementation. Replay recomputes scores and arithmetic labels. It does not rerun inference. Per-head measurements, historical state tensors and model files remain local.

[Hansen and Ghrist](https://arxiv.org/abs/1808.01513) provide the cellular sheaf framework. [Grant and Wang](https://arxiv.org/abs/2610.17117) use a paraphrase graph and degree-zero compatibility in frozen representations. [Ogasawara et al.](https://arxiv.org/abs/2610.37517) study multi-attribute steering and orthogonalization. [Mohan et al.](https://arxiv.org/abs/2602.22719) examine steering in state-space models. This experiment tests a specific degree-one risk score on recurrent arithmetic interventions. Priority remains open.
