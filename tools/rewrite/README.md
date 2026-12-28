# A small verified rewrite library for TensorScript

Can a frozen model supply a reusable law without receiving a list of answers? In a finite grammar Qwen supplied three distinct usable rules. The verifier caught 25 failed proposals and saved a counterexample for each. The accepted rules shortened later calculations, with no net gain in Qwen accuracy.

## Replay with Node 24 from the repository root

```sh
node --test tests/rewrite.test.mjs
node tools/rewrite/plan.mjs --replay
node tools/rewrite/score.mjs
node tools/rewrite/apply.mjs
node tools/rewrite/apply.mjs '((x+y)+(x-y))-y'
node tools/rewrite/apply.mjs '(x+y)+(x-y)' 'x*y' 'y+1'
```

The last two commands reduce a subtree and specialize a theorem by simultaneous substitution. The library reads candidate strings from [plan.json](plan.json) and rechecks them before use. Editing a saved validity flag cannot make a false identity pass. [Source](../../src/rewrite.ts) and [tests](../../tests/rewrite.test.mjs) use a closed expression language without evaluating user code.

## What was tested

1. **Synthesis.** A local frozen Qwen4-35B-A3B Uncensored AD IQ2_XS with the existing Repair-LoRA generated three characters per proposal. Each operand is x, y, 0, 1, 2 or 3. The operator is +, − or multiplication. There are 108 programs. Eight hand-written sources received two proposals per prompt format, greedy and sampled, for 32 proposals. The example prompt was added after inspecting weak initial outputs. Both formats used 1,280 prompt tokens and 48 generated tokens each. Plain gave 3 valid proposals, examples gave 4. They also differed in whitespace, wording and seeds. This is exploratory evidence.
2. **Verification.** A source denotes a 4 by 4 table of residues. Equality at every pair proves equality in this finite algebra. Consequently, substituting any two expressions for x and y preserves equality, since their evaluations are another residue pair. The checker also requires fewer binary operations for admission. It found 7 valid samples including duplicates. First accepted per source wins. No neural verification was inferred. Enumerating all 108 targets separately found solutions for six sources. Neither (x+1)(x−1) nor (x+y)(x−y) was expressible in this grammar.
3. **Difficulty.** Before inference every follow-up has a count of binary operations. Raw three-, four- and five-operation problems scored 3/4, 7/24 and 1/4. Each outer bin represents one source. This descriptive association cannot establish predictive power. For an identical source the shorter form can help or hurt.
4. **Correction paths.** Count mismatching table entries as energy. Change one character at a time, staying in the grammar. The minimum peak is computed by propagating the minimum over neighbors of the maximum of the current error and the neighbor's best peak, starting at exact targets. An unreachable target has null barrier. For (x*y)+(4*x), Qwen proposed 1+3 with eight errors. Any single-edit path to a correct program passes through at least fourteen errors. The global search can skip these intermediate programs. This is a property of this edit graph.
5. **Reuse.** The three retained rules simplify (x*y)+(4*x) to x*y, (3*x)+(2*x) to 1*x, and (x+y)+(x-y) to 2*x. Each was rechecked on 16 substitutions, including shared variables. The 48 specialization checks are deterministic. Qwen separately saw fresh evaluation tasks with literal subtrees in larger contexts. No rule was learned from follow-up answers.

## Matched evaluation

|Input to Qwen|Correct out of 32|Gains / regressions vs raw|Binary operations|
|---|---:|---:|---:|
|Original|11|0 / 0|128|
|Verified Qwen library|11|2 / 2|104|
|First exact target in enumerator order|13|5 / 3|80|

For each source four probes alternate adding x and subtracting y. Assignments are deterministic and correlated. Each policy has 32 one-digit predictions and 1,664 input tokens, padded with leading dots. Identical prompts share one response, for 64 physical calls. Distinct prompts ran in seeded shuffled order. The answer is the highest probability digit after a shared digit bias. [Saved responses](answers.json) include prompts and probabilities. Scoring checks the key separately by explicit source formulas. The 32 items share eight sources. They are neither independent trials nor unseen families. No generalization or novelty claim follows.

Example of opposing effects under one rule. At x=y=3, changing ((x+y)+(x-y))+x to (2*x)+x fixed 3 to 1. At x=0 and y=2, changing ((x+y)+(x-y))-y to (2*x)-y changed a correct 2 to 0. Equal denotations need not induce equal model predictions.

Only online inference was matched across evaluation arms. Offline model calls, symbolic enumeration, validation, matching, and lookup have separate costs. Counting binary operations ignores them. Even checking three accepted laws once on 16 pairs costs 192 binary operations in the direct implementation of the two expressions per pair, before rejected proposals. Saving two operations per successful use would need 96 uses just to recover that amount. No overall speedup is established.

## Fresh collection

Use a separate working copy. Keep the archived JSON for comparison. With an authenticated local llama.cpp server on loopback set LLAMA_PORT and LLAMA_API_KEY in the environment. Use Python 3 with collect.py, then Node with plan.mjs without --replay, then Python with answers.py in a fresh output directory containing the scripts and plan but no answers.json. The scripts resume existing files. The original backend was Atomic Chat llama.cpp b13710 in CPU mode with six threads and a 512-token context. Tokenizer, grammar handling, quantization and padding can affect results. No credentials, model files or training are needed for offline replay.

## Related work and attribution

[DreamCoder](https://arxiv.org/abs/2006.08381) develops reusable program libraries. [egg](https://arxiv.org/abs/2004.03082) represents equivalences for optimization. [Chen and Tian](https://papers.nips.cc/paper/2019/hash/131f383b434fdf48079bff1e44e2d9a5-Abstract.html) learn local rewriting policies. [Verified Learning for Compiler Optimization](https://arxiv.org/abs/2609.27214) combines model proposals and formal checking. Here we separate validity, operation count and frozen-model accuracy in a deliberately small exhaustive domain.

Research direction and curation by Ben Krueger. Experimental design, software, analysis and writing by OpenAI Codex. Recorded candidate programs and digit distributions by the local Qwen model.
