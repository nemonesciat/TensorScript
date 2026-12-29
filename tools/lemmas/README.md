# Inventing reusable proof steps

A proof here takes one nonzero pair modulo 11 to another by adding one coordinate to the other. A mined word becomes a parameterized matrix identity. The host proposes and schedules candidates. TensorScript contracts the occurrence table and checks the matrix assertions. The solver replays every witness by primitive addition.

From the repository root under Node 22.18 or newer, redirect stdout to UTF-8 files.

```sh
node --experimental-strip-types --test tests/lemmaPlanning.test.mjs
node --experimental-strip-types tools/lemmas/run.mjs > paired.csv
node --experimental-strip-types tools/lemmas/run.mjs --lean > Generated.lean
node --experimental-strip-types tools/lemmas/online.mjs > online.csv
node --experimental-strip-types tools/lemmas/dynamics.mjs > dynamics.csv
```

[Paper LXXXIX, audit, generated proofs and ledgers](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/tree/main/notes/lemma-planning) give the cost conventions. Replaying needs no model. gram.json contains cosine similarities of 120 synthetic state prompts from a frozen Qwen4-35B-A3B IQ2_XS model with its existing repair adapter. measure.py takes an unpooled local llama.cpp request callback and an output path to probe a different model. No personal prompts or model files are required.

The API in [lemmaPlanning.ts](../../src/lemmaPlanning.ts) takes state IDs 11x+y from 1 to 120. For example, mine(['RRL','RRL']) proposes RRL. verifyLemma('RRL') returns the checked program. prove(54,7,1,'RRL') finds a one-token witness. A null proof means the search stopped without a witness. Use fitted shortcuts cautiously when the task distribution changes.
