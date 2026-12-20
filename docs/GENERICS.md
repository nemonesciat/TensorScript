# One definition, eight dimensions

Run `node src/cli.mjs sweep examples/dimension.tsr V actual` or open **Workbench → Labs → TensorScript → Definitions → Dimension ladder** in Tensor Space. Each row is a fresh compilation. Select a dimension and inspect the partial trace. The original script stays available through Restore source when you start from the menu.

## A four-index calculation

[The program](../examples/dimension.tsr) forms the unnormalized antisymmetrizer on the tensor square, using a chosen basis. The first term keeps the indices and the second exchanges them.

$$
R^{ij}{}_{kl}=\delta^i_k\delta^j_l-\delta^i_l\delta^j_k.
$$

Fix the second index and sum over the first. Each diagonal entry receives one contribution for every other index. The contribution from the matching index cancels. Off the diagonal both terms vanish. Thus

$$
\sum_i R^{ij}{}_{il}=(n-1)\delta^j_l,\qquad
\sum_{i,j} R^{ij}{}_{ij}=n(n-1).
$$

| Dimension | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Trace | 0 | 2 | 6 | 12 | 20 | 30 | 42 | 56 |

Try replacing `sub(direct,swap)` with `add(direct,swap)`. Each matching pair now contributes two. Predict the new sequence before comparing it to the assertions. The second calculation uses a fixed plane, so changing V alone never resizes Plane.

**Scope of evidence.** The sweep gives eight exact computations. The exported Lean code checks a particular instance within its expansion budget. Independently, [Alternation.trace_alternation](../lean/alternation.lean) proves the double sum formula for every natural dimension with integer coefficients, including zero. Run `lean lean/alternation.lean` with Lean 4.24. The proof uses zero-based indices. It does not verify the compiler or the correspondence between the two encodings.

## Dual arrows

[Dual composition](../examples/dual-composition.tsr) uses maps from U to V to W. The covector travels from W* to V* to U*. Direct and staged pullbacks both give (-1, 0), pairing to -3. Changing the declaration of f from W* to U* is a type error despite identical dimensions. A basis identification requires an explicit map.

## An integral trace-free operation

[Remove trace](../examples/trace-free.tsr) computes nA − tr(A)I on two spaces using the same definition. Taking its trace gives zero. This is n times the usual trace-free part over the rationals. Over the integers it avoids division, and applying it twice scales the first result by n.

## Review and automation

The sweep accepts source, a named space and a node name. Its JSON rows include the dimension, type, component count, first eight entries and assertion outcomes, or a diagnostic. It returns a nonzero exit status on a failed check or invalid dimension. A fixed literal stays fixed. A mismatch reports the data error instead of padding the tensor.
