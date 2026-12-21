# How much does a proof cost?

Two operations on an integer matrix commute. Does that make every derivation between them cheap? This finite experiment gives an exact answer for a small pair of words.

## Run the checker

From the repository root with Node 24 and npm ci installed, run

```sh
node src/cli.mjs proof-path examples/commuting.json
node src/cli.mjs proof-replay examples/commuting-witness.json examples/commuting.json
```

The first command searches. The second verifies a stored proof against the original problem without importing the search code. You can also pipe a generated witness into the verifier.

```sh
node src/cli.mjs proof-path examples/commuting.json | node src/cli.mjs proof-replay - examples/commuting.json
```

## The mathematical question

Start with the 2 × 2 identity. A doubles the first row and B doubles the second column. They commute by associativity. After i letters A and j letters B the diagonal entries are 2ⁱ and 2ʲ. A word costs one for each nonempty proper prefix where those entries agree modulo m. Count positions, including repeated collisions. Exclude both endpoints of the prefix scan.

A proof exchanges adjacent unequal letters. Its height is the largest word cost visited, including both endpoint words. Its area is the number of swaps. Minimize height first, then area at that height. This particular measure is a choice of observation, not a universal measure of mathematical difficulty.

For AABABB and BBABAA modulo 5 the endpoint matrices are both diag(8,8). The words both cost zero. At budgets 0, 1 and 2 the connected component containing AABABB has 2, 6 and 20 words respectively. Only the last contains BBABAA. One shortest proof is

```
AABABB → ABAABB → BAAABB → BAABAB → BABAAB → BBAAAB → BBAABA → BBABAA
```

## Why seven is sharp

Count pairs in which B precedes A. The count rises from 1 to 8 and one swap changes it by exactly one. This forces at least seven swaps at every budget. For the height bound, the six words reachable at budget one form a closed set under every swap that stays within that budget. The target lies outside. The displayed path attains both bounds.

[ProofPath.lean](https://github.com/nemonesciat/TensorScript/blob/main/lean/ProofPath.lean) proves commutation, the two lower bounds and attainment for this specific problem in Lean 4.24.0. Run `lean lean/ProofPath.lean`. The Lean file defines its own graph and cost. It does not verify the TypeScript implementation or arbitrary inputs.

## Certificate contract

The [problem](https://github.com/nemonesciat/TensorScript/blob/main/examples/commuting.json) contains start, target and modulus. Words must be permutations of 1–12 letters drawn from A and B. The modulus is an integer from 2 through 2147483647. The largest graph has 924 vertices. Arithmetic stays exact in this range.

The [certificate](https://github.com/nemonesciat/TensorScript/blob/main/examples/commuting-witness.json) carries schema `tensorscript/adjacent-path/1`, the problem, every word, height and area. Replay checks endpoints, one adjacent swap per step, one-based collision positions and expenses. It independently exhausts the component at height minus one and computes shortest distance at the claimed height. Alternative optimal paths are valid. Omitting the optional problem filename checks only the embedded problem. Supply the filename to bind the claim to an external task.

This CLI experiment implements the two-letter fragment of the [ATG proof-path proposal](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/wiki/Arithmetic-homotopy-and-the-cost-of-a-proof). General typed rewrites, proof canvas replay and comparisons between proofs remain future work.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
