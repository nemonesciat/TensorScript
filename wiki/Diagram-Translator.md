# Diagram translator and equivalence

A tensor occurrence has one ordered port per slot. Upper and lower ports of the same named space may meet. A free wire ends at an ordered output. A crossing alone has no mathematical effect.

Save these two programs as `left.tsr` and `right.tsr`.

```tsr
space V = 3
symbol A,B : [V V*]
R = A[^i,_j] B[^j,_k] -> ^i,_k
```

```tsr
space V = 3
symbol A,B : [V V*]
R = B[^m,_y] A[^x,_m] -> ^x,_y
```

Run `tsr diagram left.tsr` to read the graph and `tsr diagram left.tsr right.tsr` to compare. The result [1,0] matches the first occurrence to the second and vice versa. Component multiplication commutes and the sum over j can be renamed to m. The output order fixes the two free ports. In src/diagram.ts, `replayDiagram(left,right,permutation)` independently checks the bijection of occurrences and wires. This is a structural check in TypeScript.

For a structural match, **Export law** writes a standalone TensorScript claim. Run `tsr algebra diagram.law.tsr` for symbolic normalization or `tsr polynomial-lean diagram.law.tsr > Diagram.lean` and then `lean Diagram.lean` for independent component proofs. Export alone does not verify Lean. Each backend has its own expansion limits.

Now try `R = B[^i,_j] A[^j,_k] -> ^i,_k`. This computes BA. A **different** report supplies exact integer arrays in row-major order and a zero-based output coordinate with unequal values. This refutes a general identity. Specific matrices can still commute.

**Incompatible** means signatures disagree. **Unknown** means bounded search found neither certificate nor witness. Equality on sampled inputs never certifies equality. Inputs are unrestricted symbols over finite free integer modules, with explicit spaces and one indexed product (up to 16 occurrences within compiler limits). Use `-> Int` for closed diagrams. Symmetry assumptions, sums and arbitrary programs are outside this fragment.

In Tensor Space, select a Workbench map and open **Diagram translator**. Pin a reference, move boxes, change wires and inspect the evidence. Workbench inputs are treated as independent symbols by name. Insertion reuses their live definitions. The certificate concerns the formal contraction and makes no claim about floating-point rounding.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
