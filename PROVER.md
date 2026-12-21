# What would make TensorScript a useful proving language?

TensorScript is strongest when it can show exactly where an index, sign or assumption enters a calculation. The first release worth demonstrating as a prover should let someone else reproduce that explanation, change a premise and see precisely what breaks.

## Indexed observations

[Reconstruction](wiki/Reconstruction.md) joins ordered coefficient fields, typed lemma substitution, exact unfolding and forward equality transport. A field has up to four direction slots. Variance, changes of basis and contraction still belong to separate fragments. The next integration test should transport a proof through an explicit finite contraction and reject a free index that would be captured.

## Typed equations and the second identity

The [theorem language](wiki/Theorem-Language.md) implements named equations, sorted arguments, assumption checks and explicit linear combinations of earlier results. [Second Bianchi](wiki/Second-Bianchi.md) checks two derivations, a defect formula and a commutator probe. The two Bianchi exporters still speak different fragments. A next milestone is a shared statement representation that preserves free and contracted slots and certifies the translation.

## First milestone reached

[First Bianchi](wiki/First-Bianchi.md) now has a dedicated certificate for the three-row coordinate fragment. Lean checks the source rendering, the expansion, the six pairings and the theorem. The generic abstract exporter below still has its original boundary.

## What works today

From a checkout with Node 24, run `npm ci` once. Try these examples in order.

| Command after `node src/cli.mjs` | Evidence | Limit |
| --- | --- | --- |
| `algebra examples/algebra-1.tsr` | Zero residual for the contraction of an antisymmetric and a symmetric tensor | Integer polynomials in dimension three, subject to the declared symmetries |
| `abstract examples/connection-1.tsr` | Cancellation of the cyclic curvature sum | Component expansion in the specified model |
| `abstract-lean examples/connection-1.tsr` | Emits a Lean implication with component hypotheses | Check the output with Lean. The validity of the translation and the geometric origin of the assumptions remain separate obligations. |
| `proof-replay examples/commuting-witness.json examples/commuting.json` | Checks each step and both costs against the supplied problem | Replay establishes feasibility. [The Lean proof](https://github.com/nemonesciat/TensorScript/blob/main/lean/ProofPath.lean) separately establishes optimality for this instance. |

Read the [proof path experiment](wiki/Proof-Paths.md) for the budget definition. The graph has 20 vertices. At budget one, six are reachable and the target is outside that set. At budget two a path reaches the target in seven swaps. That separates the existence of an equality from the cost of deriving it with a chosen set of rules.

## Priorities for the next release

1. **Make one theorem portable.** Start with the first Bianchi identity. Give it a stable name, typed binders, domain, dimension, slot order and explicit torsion hypothesis. Bundle the source, elaborated goal, assumptions with source locations, steps, checker version and Lean statement. A clean checkout should reproduce the result with one command.
2. **Check the meaning of the exported statement.** Define the relevant connection and curvature components once in Lean and derive the expanded premises from those definitions. Check the translation against that specification. A changed index, dropped hypothesis or swapped sign must fail or be justified by a new derivation. Report which premise is still open. Reject placeholders and audit the axioms used.
3. **Make proofs reusable.** Apply a named lemma under a contraction and show how its slots and hypotheses were instantiated. Require capture-free renaming and preserve the distinction between a vector space and its dual. Test transport across two bases and rejection across unrelated spaces of equal dimension.
4. **Let researchers inspect failures.** Pair a successful proof with a failing variant. For a concrete refutation show the input and unequal components. If the checker merely runs out of rules, report an unresolved goal. A nonzero residual alone need not refute a claim under additional assumptions.

The release test is a second author who can reproduce the Bianchi proof, identify every assumption and reuse a lemma in another calculation without reading the TypeScript evaluator. Defer broader proof search until that test passes.

## Tensor Space integration

Import `wireOperations()` from `src/fields/wires.ts` or read the [operations JSON](https://nemonesciat.github.io/TensorScript/data/wire-operations.json). The format is `tensorscript/wire-operations/1`. Match the selected object's frame and kind to an ordered input slot. Preserve the other slot even when the two kinds agree. Composition applies the right map first. Bilinear inputs require `bindAxis` equal to 1, 2 or 3 for the Cartesian view. The bind operation itself uses the supplied vector. Use `runWires` to validate the completed program.

Each operation supplies a stable key, display name, ordered inputs, output, frame, description, example and evidence status. All six operate numerically in the Cartesian frame `euclidean3`. The existing `tensorscript/wires/1` format is unchanged. A successful wire evaluation supplies a numerical observation. A proof needs separate evidence.
