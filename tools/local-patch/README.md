# Can a small edit preserve the benefit of a larger one?

[TensorScript command](../../wiki/Local-Corrections.md) · [Paired outputs](pairs.jsonl) · [Scorer](score.mjs) · [Cohomological extension](extension.md)

Ben Krueger proposed combining local corrections through compatibility conditions. OpenAI Codex designed and implemented the comparison and wrote this report. This is an exploratory fixed-model pilot.

## Results

The gate selected the 24 prose prompts and left all 12 assignment controls untouched. Exact scores for edited prompts follow. Changes compare the entire output against native. Final-only scoring was added after inspecting the traces.

| Policy | Mean blocks written | Exact / 24 | Repairs | Losses | Changes | Final only / 24 |
|---|---:|---:|---:|---:|---:|---:|
| Native | 0 | 4 | 0 | 0 | 0 | 8 |
| Repeat | 0 | 4 | 0 | 0 | 0 | 8 |
| Full | 960 | 6 | 3 | 1 | 14 | 7 |
| Local | 39.38 | 4 | 0 | 0 | 10 | 9 |
| Random | 39.38 | 4 | 1 | 1 | 15 | 6 |
| Glue | 40.33 | 5 | 1 | 0 | 11 | 9 |

The primary test found no improvement. The two selective masks retained 50.30% and 50.77% of squared displacement on average. The two component charts overlapped on 37.5 blocks on average. Native and repeat matched throughout. Only four initially correct traces were exposed to an edit. Zero observed losses gives little assurance about future retention.

All three full repairs occurred on addition. On 129 + 6 followed by doubling, the native output was 129,270. Full and glue corrected the intermediate value to 135. The local and glued masks on that prompt differed by replacing block 305 with 813 (zero-based recurrent layer-major order). The same swap failed to repair 137 + 7. Full broke 8 × 101 followed by adding two, changing 808,810 to 802,804. Two of the three full repairs already had the right final value. This can reflect improved reporting of the intermediate answer. It does not establish stronger arithmetic reasoning.

Assignment controls scored 12/12 in every branch. Their prose counterparts scored 3/12 under native, full, local and glue and 2/12 under random. All net gains from full and glue were outside that paired subset. Test prompt rewriting head-to-head with editing on a fresh balanced panel before choosing an intervention. The current controls use a different prompt and are not an equal-token treatment arm.

## Replay

Run `node tools/local-patch/score.mjs` in the TensorScript checkout with Node 24. It recomputes answers, paired gains and losses, first-coordinate accuracy and agreement across prompt forms from compact traces. Style is recorded as a sign. Block sizes and energies in this file are summaries. A separate audit on the full local records replays the block selector. No model snapshots, personal prompts, model weights, or calibration tensors are distributed. Score replay alone cannot reproduce inference.

## Protocol fixed before scoring

Use Qwen4-35B-A3B-Uncensored-AD IQ2_XS with its existing Repair-LoRA fixed across all branches. CPU llama.cpp b13710, six threads, greedy decoding, thinking disabled, seed 739, seven output tokens. Only values of the 30 × 32 recurrent head matrices of size 128 × 128 may change. Restore the same prefix before the final template token independently for each branch. Keep the recipient attention cache. Shuffle branch order per prompt. The answer grammar requires two three-digit numbers separated by a comma. No intermediate label, verifier feedback or retry.

Twenty-four new unordered operand pairs were excluded from the earlier calibration and evaluation lists by filtering candidates against those lists. For each small operand 3 through 8 draw four different eligible integers from 101 through floor(998/small). Within each small operand balance the two operations and both operand orders. Twelve calculations also get an assignment-format control, split evenly between words and symbols. The 36 prompts are correlated. The endpoint is the entire pair, scored only after generation.

- For multiplication ask “Multiply A and B. Then add two to the result. Give the intermediate result followed by the final result, separated by a comma without spaces.”
- For addition use “Add A and B. Then double the result.” with the same suffix.
- Assignment prompts use “Compute x = A times B, then y = x plus 2. Reply with x and y as two numbers separated by a comma. No spaces.” Swap the operators for addition or substitute symbols.

## Intervention

Reuse the earlier 16 calibration contrasts of symbolic and prose recurrent states, from (3,8), (4,7), (2,27), (5,12) crossed with both orders and both operations. No parameter fitting during this study. Read every eighth row and column starting at zero-based offsets 3 and 5. Apply interventions only if this feature vector is closer to the prose centroid than the symbolic one. The gate has no labels for operations or answers.

Let K be the blockwise rank-four truncation of the mean symbolic minus prose displacement. Let D be the existing affine prediction of the full displacement. For centered prose feature rows Z, centered recipient feature f and G = Z Zᵀ, the combination weights on calibration displacements are 1/16 plus the corresponding entries of (G + 0.1 trace(G) I / 16)⁻¹ Z f.

- Native and repeat restore unchanged state.
- Full adds D + K on all 960 blocks.
- Local (primary) adds it only on the smallest descending prefix containing at least half the squared Frobenius norm. Break ties by block number.
- Random samples the same number of blocks without replacement (NumPy generator seed 821 + prompt index), rescaling the restricted displacement to match local's norm. This can amplify weak directions.
- Glue takes the union of the two half-energy masks computed separately for D and K. Write D + K once per selected block, including shared blocks.

All six policies receive identical inference budgets. One prefix preparation is shared per prompt, including a one-token snapshot request. The intervention planner computes the full displacement even for sparse masks. Width is a write count, with no inference speedup established. Exact preservation is rejected on any loss of a previously correct answer. Comparisons beyond local versus native are exploratory.

## Relation to prior work

[Li et al.](https://arxiv.org/abs/2306.03341) intervene on selected attention heads. [Mohan et al.](https://arxiv.org/abs/2602.22719) study steering in Mamba state-space models. [Li, Li and Huang](https://arxiv.org/abs/2602.01654) develop context-dependent steering. [Zhang and Nanda](https://arxiv.org/abs/2309.16042) study sensitivity to patching methodology. Here the intervention edits recurrent memory in a hybrid model at a single boundary. All four edit policies use the same prior calibration. The comparison isolates block selection and scaling within that setup.

The overlap experiment restricts one shared tensor. Consistency is automatic by construction. The independent graph solver checks a more demanding scalar compatibility problem exactly. Its certificate does not imply semantic retention in the model.
