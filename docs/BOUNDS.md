# Proof maps for bounds

A map asks whether a goal follows from explicit equalities and weak inequalities in a partially ordered set. The measures are abstract. Units prevent comparing unrelated quantities. Descriptions and citations are for readers. The checker never turns a citation into a proof.

```text
# Integral A and B act on one tensor leg, with BA = I.
# Assume a local functional P monotone under these maps.
measure initial : Price | P(T)
measure encoded : Price | P(AT)
measure restored : Price | P(BAT)
given forward : encoded <= initial | Apply monotonicity to A
given backward : restored <= encoded | Apply monotonicity to B
given inverse : restored = initial | BA = I implies BAT = T
goal encoded = initial
```

Disable **backward**. Monotonicity of A gives the upper bound. Without the bound for B, the assignment initial = restored = 1 and encoded = 0 is consistent with the remaining facts. This is a countermodel to the abstract implication. It makes no claim that a tensor realizes those values.

For the [rank outline](../examples/rank.bounds), the [December preprint](https://github.com/openai/math/tree/main/preprints/On-the-Birch-and-Swinnerton-Dyer-Conjecture-for-elliptic-curves-over-Q-December-19-2026/) supplies two external statements. This example assumes the analytic setup and both inequalities. The [release guide](https://github.com/openai/math/blob/main/lean/docs/386.md) describes separate formalization work. The local theorem checks only how the bounds combine. It never verifies either external statement or the leading coefficient.

## Run on Node 24

```sh
node src/cli.mjs bounds examples/replication.bounds
node src/cli.mjs bounds examples/replication.bounds backward
node src/cli.mjs bounds-lean examples/rank.bounds > Rank.lean
lean Rank.lean
```

The optional last argument is a comma-separated list of disabled premises. Exit codes are 0 for success, 1 for a countermodel and 2 for an invalid request. Lean output uses generated identifiers and takes every used premise and the order laws as hypotheses.

## Why this fragment is complete

Represent x ≤ y by an edge from x to y. Equality adds both directions. Breadth-first search finds a shortest route. Reflexivity and transitivity prove each route, and antisymmetry combines opposite routes. If y is unreachable from x, assign 1 to all measures reachable from x (including x) and 0 elsewhere. Every edge is monotone by closure. The requested inequality fails in the two-element chain.

Use one declaration per line with optional whole-line # comments, up to 24 measures and 64 premises. Write <= or =. Only the last line can be a goal. Computations, strict inequalities and functions on measures remain outside the grammar.
