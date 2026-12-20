# Ordered symbolic mathematics

Start with [Jacobi](../examples/symbolic-jacobi.tsr) or the [product rule](../examples/symbolic-leibniz.tsr). In Tensor Space, choose Workbench → Labs → TensorScript → Symbolic Jacobi. Select a term to trace its origins, then cancel opposite products or play the derivation. Change the bracket from subtraction to addition and run again. What still cancels?

## Why the arrows close

For any linear maps A, B and C from a module to itself, define [A,B] = AB − BA. Products act from right to left. Associativity lets us omit parentheses, but order still matters.

| Summand | First | Second | Third | Fourth |
| --- | --- | --- | --- | --- |
| [A,[B,C]] | +ABC | −ACB | −BCA | +CBA |
| [B,[C,A]] | +BCA | −BAC | −CAB | +ACB |
| [C,[A,B]] | +CAB | −CBA | −ABC | +BAC |

Each ordered word appears exactly twice with opposite signs. For example, the first term of row one cancels the third of row three. The sum is the zero map. This uses distributivity and associativity, so the calculation is independent of the chosen basis or dimension.

## Evidence and limits

A formal symbol denotes a linear map with a declared domain and codomain. The checker treats different names as independent and preserves repeated names. Composition concatenates ordered words. The identity contributes the empty word. Addition and subtraction combine signed lists. For equality, subtract the right side and collect equal words. A zero residual derives the identity under these laws. A remaining word leaves the goal open. Special relations and dimension-specific identities can require other methods.

The [independent Lean proof](../lean/jacobi.lean) checks Jacobi on any integer module for three maps preserving differences. Run `lean lean/jacobi.lean` with Lean 4.24. It covers the stated commutator identity only. It does not certify the normalizer or changes to your program. Numerical execution, component export and Lean generation require concrete inputs.

## Machine interface

Run `node src/cli.mjs check examples/symbolic-jacobi.tsr` for a readable trace or replace check with derive for JSON. Pair indices are zero-based positions in the terms array. Each term has a sign, a word of symbol names and a path listing contributing graph nodes. Resolve node names against the typed graph from the json command for source lines and call frames. Reloading a graph recompiles its source. The derivation is recomputed. An open proof request returns exit status 1.
