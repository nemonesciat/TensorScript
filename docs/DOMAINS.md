# Cross-domain experiments

Each entry is a checked integer calculation. The filenames link to complete programs. Use Node 24 with `node src/cli.mjs check examples/geometry.ricci.tsr` or open the file in Tensor Space. The same examples are available under Library.

| Domain | Definition and experiment | Scope |
| --- | --- | --- |
| Multilinear algebra | [Ricci contraction](../examples/geometry.ricci.tsr) | Construct two products, subtract and contract one upper and one lower slot. |
| Arithmetic | [Lattice retraction](../examples/arithmetic.replication.tsr), [valuation](../examples/arithmetic.valuation.tsr), [reconstruction](../examples/arithmetic.localPart.tsr) | Verify a left inverse or recover the supported prime parts of an integer. The local examples use 2, 3, 5 and 7 only. |
| Representation theory | [Symmetric generator](../examples/representation.symmetric.tsr), [exterior generator](../examples/representation.exterior.tsr), [group action](../examples/representation.action.tsr) | Unnormalized sums and differences in tensor coordinates. The group test checks the square of a specified involution. |
| Differential geometry | [Pull a metric through a Jacobian](../examples/geometry.pullMetric.tsr) | At one point, supply the differential of a map. The earlier connection examples take derivative components as data. |
| Category theory | [Commuting square](../examples/category.square.tsr), [tensor-square functor](../examples/category.tensorSquare.tsr) | Compare two paths on specified integer maps between free modules. |
| Logic | [Finite witness](../examples/logic.swap.tsr) | Change exists to forall. A matching diagonal entry suffices for one witness. Off-diagonal entries falsify the universal test. |
| Formal verification | [Partial order proof](BOUNDS.md), [component check](../lean/ricci.lean) | Separate generic implications with stated premises from concrete component goals. |

## Evidence

The quantified operators range over finite tuples of basis coordinates. The compiler aligns both sides by the declared free indices. Lean export for a universal check emits one theorem per tuple. For an existential check it exports the equality at the chosen witness and rejects a missing witness. A local arithmetic certificate supplies an exponent e and checks divisibility by p^e, failure of divisibility by p^(e+1), and membership of p in the supported list. The compiler and its interpretation of mathematical intent remain trusted.

A useful next step is to represent general rings, exterior powers as quotient objects, chart overlaps, bundle transitions, symbolic derivatives, diagrams of arbitrary composable morphisms and general quantified claims. Each extension needs explicit semantics, independent examples and evidence that reflects its scope.
