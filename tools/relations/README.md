# Discovering relations from an invariance requirement

Run with Node 24 at the repository root.

    node --experimental-strip-types tools/relations/run.mjs --example
    node --experimental-strip-types tools/relations/run.mjs --concepts > concepts.jsonl
    node --experimental-strip-types tools/relations/run.mjs > paired.csv
    node --experimental-strip-types tools/relations/laws.mjs > GeneratedLaws.lean
    node --experimental-strip-types --test tests/relationDiscovery.test.mjs

The example emits a TensorScript program for the first independent product outside the span of nested binary relations. On the displayed shears the result has trace two. Every nested commutator has trace zero.

The search starts with all ordered words using each input once. Ask that inserting the identity into any slot give zero. Linear algebra over the field of 101 elements fixes the relative sign of the two binary words. The host then tries iterating the inferred rule and multiplying pairs of iterates. It checks formal coefficients and selects independent terms. This is restricted concept formation. The shift requirement and the grammar are supplied. TensorScript executes the resulting integer examples, while TypeScript performs elimination and proposes operations.

The concepts command checks all 56 terms and the dimension-two observation gaps. It verifies that one extra output measurement in degree four and five extra deletion measurements in degree five close the corresponding gaps. A failed assertion terminates the run. In a matching ATG lean checkout run lake build ATG.RelationDiscovery and lake env lean path/to/GeneratedLaws.lean. The emitted proofs cover the individual vanishing laws and a three-term identity. They do not formalize the rank search.

[Paper LXXXVIII and archived results](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/tree/main/notes/relation-discovery)
