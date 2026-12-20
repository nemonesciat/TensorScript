# Mathematical proof canvas

[Open the workshop](https://nemonesciat.github.io/Tensor-Space/proof-076.html#proofCanvas) · [Checker](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/canvas.ts)

Type a proposition on each node. Select a conclusion, then a matching numbered hypothesis. Select a linked input with no pending output to detach it. Trace a node to highlight its dependencies. The goal status counts only reachable obligations. The checker rejects cycles anywhere.

## Example

```proof
given both : P & Q
first p : P, Q
second q : P, Q
pair swap : Q, P
goal flipped : Q & P
link both -> p.1
link both -> q.1
link q -> swap.1
link p -> swap.2
link swap -> flipped.1
```

## Declarations

| Syntax | Meaning |
| --- | --- |
| `given h : P` | A hypothesis of the exported theorem |
| `rule f : P, Q => R` | Assumed implication P → Q → R, with one to six ordered inputs |
| `pair t : P, Q` | Build P ∧ Q from P and Q |
| `first t : P, Q` | Extract P from P ∧ Q |
| `second t : P, Q` | Extract Q from P ∧ Q |
| `apply t : P, Q` | Apply P → Q to P, yielding Q |
| `goal g : R` | One target, with one input and no output |
| `link t -> g.1` | Connect t to the first input of g |

Use ASCII identifiers starting with a letter, up to 32 characters. Propositions use parentheses, conjunction `&` and right-associative implication `->`. Conjunction binds more tightly. Matching uses parsed structure, with case-sensitive atoms. Use `| description` after a declaration for human context. Descriptions have no logical force. Standalone # comments are omitted by the canonical printer. Limit proofs to 64 nodes and 32768 characters.

## Checking and export

```sh
node src/cli.mjs proof examples/composition.proof
node src/cli.mjs proof-lean examples/swap.proof > Swap.lean
lean Swap.lean
```

The proof command reports an ordered dependency list, premises and open ports. Exit codes are 0 for complete conditional wiring, 1 for open inputs and 2 for invalid input. Export refuses missing premises on the goal path. Each given or user rule on that path becomes a Lean hypothesis. Logical nodes use Lean conjunction introduction, projection and function application. The exported theorem uses abstract propositions. Lean checking the wiring does not verify that an atom describes a particular tensor or that a supplied rule holds.

Try [the gluing exercise](https://github.com/nemonesciat/TensorScript/blob/main/examples/gluing.proof). Its second input is intentionally open. Connect the right sphere hypothesis. Inspect how it becomes an explicit assumption in Lean.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.33.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
