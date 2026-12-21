# Exact evidence for finite tensors

A matrix can agree with its transpose somewhere and still fail symmetry. Save this as swap.tsr.

```text
space V = 2
import logic.swap(V)
T : [V* V*] = tensor(1,2,3,4)
S = swap(T)
assert exists _i,_j : T[_i,_j] = S[_i,_j]
```

```sh
node src/cli.mjs evidence swap.tsr > report.json
node src/cli.mjs replay-evidence swap.tsr report.json
```

The first assertion has a witness at (1,1), where both entries are 1. Both commands initially succeed. Replace exists with forall and regenerate the report. The revised assertion has a counterexample at (1,2), where 2 differs from 3. Both commands return status 1 after the change because the assertion fails. Status 0 means all assertions pass. Status 2 indicates an error such as a changed report or invalid source.

## Reading the report

The format is `tensorscript/finite-evidence/1`. Each assertion records its line, elaborated operands, quantifier and ordered output slots. Coordinates start at one and the last slot varies fastest. Scalars have the single coordinate tuple (). Values are exact integer or reduced rational strings. An ordinary assertion compares all components.

| Conclusion | Meaning |
| --- | --- |
| witness | First matching tuple for exists |
| counterexample | First unequal tuple for forall |
| all-equal | Every tuple matched |
| none-equal | Every tuple differed |

The examined count describes the comparison scan, excluding the work of evaluating the operands. The last two outcomes exhaust the finite range and have no decisive tuple.

## Scope and trust

Replay recomputes the report from separately supplied source and compares every field. It normalizes CRLF and a leading byte order mark. Even a comment edit otherwise changes the source. Replay uses the same compiler and exact evaluator. It provides reproducibility for this input only. It establishes neither a universal law over arbitrary tensors nor an independently checked Lean proof.

Use concrete [integer or rational programs](Scalar-Domains.md) with at least one assertion. Symbolic programs and sampled fields require their own evidence methods.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
