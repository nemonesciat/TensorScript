# Seed Compiler and the limits of reconstruction

A compact seed is a set of trusted observations interpreted by a decoder. TensorScript can compile the consequences into an executable operation. It also reports when the observations leave alternatives open. This gives a model a way to propose a law, test it against evidence and inspect the alternatives before using the law in a proof.

[Research note (PDF)](https://github.com/nemonesciat/TensorScript/blob/main/tools/seed/Verification.pdf) · [Proof and replay archive](https://github.com/nemonesciat/TensorScript/tree/main/tools/seed) · [Compiler](https://github.com/nemonesciat/TensorScript/blob/main/src/seed.ts) · [Tests](https://github.com/nemonesciat/TensorScript/blob/main/tests/seed.test.mjs)

## A puzzle with a multiplication table

Each row and column contains 0, 1, 2 and 3 exactly once. There are 576 labeled Latin squares of order four. The following clues select one.

```
0 3 . .       0 3 2 1
. 0 . .       1 0 3 2
. . 1 .       3 2 1 0
. . . .       2 1 0 3
```

From the TensorScript checkout with Node 24, run `npm run tsr -- seed examples/latin.seed.json`. The ATG-Prover tool `atg_compile_seed` accepts the same object.

```json
{"family":"latin4","clues":[[0,0,0],[0,1,3],[1,1,0],[2,2,1]]}
```

Rows and columns start at zero. Use `group4` only with a justified associativity assumption. An associative Latin square is a group table. There are 16 labeled possibilities here. The compiler reports contradictions, forced cells, two competing witnesses when ambiguous and an informative next query minimizing the largest remaining branch. With one survivor it searches for a smallest defining subset of the supplied clues. Supply all 16 entries for global minimization. The emitted one-hot multiplication tensor computes both bracketings of all 64 triples. The runtime checks all 128 products against direct lookup. A nonassociative law can pass replay.

## Coherent errors

Remove the last observation. Sixteen completions survive. A second table with rows 0312, 1023, 2130, 3201 satisfies every Latin constraint and the first three observations. It gives 3 where the trusted fourth clue requires 1. Supply the flat table as optional `candidate` to audit it. Candidate values never enter the evidence. Even a uniquely decoded answer can be wrong when the seed or family assumptions are wrong.

## What a seed costs

Of 576 tables, 432 have minimum four clues and 144 require five. Restrict the alternatives to the 16 group laws and two clues suffice and are necessary for each. Addresses matter. The deterministic minimum finder uses 22 distinct masks, and knowing just the mask leaves 24 or 48 candidates. Four values alone would ignore that information. With the family shared, a fixed table identifier takes ten bits. Four explicit coordinate-value triples take 24 bits in a simple encoding. A short teaching example need not minimize storage.

## Verification with unreliable observations

When the target is known and at most one external reply can be wrong, checking it against all 575 alternatives needs twelve fixed reads or nine adaptive reads. Both classes have the same price despite their unequal clean minima. The note derives the exact law for any error budget and provides finite witnesses. Output panels use zero-based row-major cell indices. The compiler assumes exact input clues. It does not correct noisy clues by treating them as exact.

## Qwen pilot

Four boards, 46 held-out cells, 138 local one-digit decisions. Each format used 3,450 input tokens and 46 output decisions. Compact clues gave 4 correct cells, a complete grid minus the target gave 2, and clues with a checked list of the three other row entries gave 33. No entire board was recovered by Qwen. The exact compiler recovered all four. The third condition used external computation equivalent to solving the puzzle. All hints replay from just the seed. This is a test of extracting consequences with tightly constrained inference. It does not demonstrate learning, general mathematical competence or equal total compute.

## Further reading

[Hatami and Qian](https://arxiv.org/abs/1606.00032) connect teaching dimension and critical sets. [McGuire, Tugemann and Civario](https://arxiv.org/abs/1201.0749) use hitting sets for Sudoku. [Wang and colleagues](https://arxiv.org/abs/1905.12149) investigate neural reasoning with a differentiable solver. The archive distinguishes established concepts from our finite checks. No training or priority claim.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
