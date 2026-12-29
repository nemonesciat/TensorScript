# Combining local corrections

Run `node src/cli.mjs local-patch examples/local.patch.json` with Node 24. The command accepts JSON from a file or standard input using `-`. It does not open a model.

## Exact differences

Imagine three local corrections. Only their relative shifts are specified. Moving from A to B adds half a unit and moving from B to C adds another half. A direct A to C request of one unit agrees. A request of two leaves a unit around the loop. Every edge separately has a solution.

Use mode `offsets` with positive rational `weights`, a list of zero-based `protected` vertices pinned at zero and `edges` of the form `[from,to,"difference"]`. Quote the numbers representing weights and differences. At most 1,024 vertices, 8,192 edges and 12 digits per numerator or denominator are supported. Intermediate rational size is bounded.

Each edge requires x[to] − x[from] = difference. Introduce one extra anchor numbered n, with zero difference to every protected vertex. A traversal propagates tentative coefficients from the anchor and then from one root in every untouched component. A disagreement returns a closed walk and its signed residual, including anchor edges when necessary. The anchor symbol represents a constraint, not a model coordinate.

On this graph every edge assignment is a 1-cocycle. Its class in H¹ over the rationals vanishes exactly when it is a difference of vertex coefficients. Summing differences around loops proves necessity. The traversal proves sufficiency. This test detects contradictions between two pins even on an original tree. If a higher-dimensional complex is used, the cocycle condition must first be checked on faces.

All solutions on a free connected component differ by one constant. Subtract the weighted mean to minimize the sum of weight times squared coefficient. Expanding the square shows that any further translation by t adds t² times the component weight. The example returns coefficients 0, 1/2, 1, −3/2, 1/2 and action 9/2. The action measures a single displacement in a specified metric.

## Shared block values

For `{"mode":"blocks","energy":[1,2,2,3],"charts":[[1,2],[2,3]],"protected":[]}` the output contains two alternative masks. The local mask [3,1] captures at least half the energy using the fewest eligible blocks, since no other fixed-size set beats the largest terms. The union [1,2,3] writes each requested block once. Both charts must already use the same underlying displacement. The command has no way to compare two arbitrary tensors from their energies. It refuses a requested protected block or insufficient accessible energy. This mode uses floating point and resolves ties by lower index. A threshold very close to a partial sum is sensitive to rounding.

A protected block stays fixed at the edit boundary. Later computation can still read other blocks and change the answer. The [Qwen experiment](https://github.com/nemonesciat/TensorScript/tree/main/tools/local-patch) measures this separately.

## Measuring disagreement before generation

Use `{"mode":"overlap","layers":[[1,2,3],[9,9]]}`. Each layer has two vertices joined by parallel comparison edges. Only one offset between vertices is allowed per layer. The output gives the raw norm, the residual after subtracting each layer mean and the largest signed cycle gap per layer, with zero-based edge indices. In the example the second layer can be reconciled exactly. The first leaves squared residual two. Adding the same constant to every edge in a layer leaves the residual unchanged.

This numeric score uses equal weights and floating point. A single edge has no cycle. Use offsets mode for rational feasibility certificates. The [prospective Qwen study](https://github.com/nemonesciat/TensorScript/tree/main/tools/overlap) tests whether obstruction size ranks behavioral failures. A score alone never certifies an answer.

## Further reading

[Hansen and Ghrist](https://arxiv.org/abs/1808.01513) develop cellular sheaf cohomology. [Bosca and Ghrist](https://arxiv.org/abs/2603.14831) study restrictions in feedforward ReLU networks. The exact solver here covers scalar differences on a graph. Extending it to independently proposed changes in overlapping transformer subspaces requires specifying restriction maps and measuring their residuals.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
