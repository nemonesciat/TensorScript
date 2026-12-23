# Axioms and proof dependencies

A theory gives fixed objects and names to equations that you accept as premises. A proof can cite those equations with explicit arguments. The checker traces those citations back through lemmas. Start with [the worked example](https://github.com/nemonesciat/TensorScript/blob/main/examples/metric.theory).

## Try a small theory

Save the following as `form.theory`.

```tsr
theory SymmetricForm
  object g : [I I]
  axiom swap(i:I,j:I) : g[i,j] = g[j,i]
  lemma flip(i:I,j:I) : g[i,j] - g[j,i] = 0
    use swap(i,j)
    sum
end

theory Study extends SymmetricForm
  axiom diagonal(i:I) : g[i,i] = 0
  theorem cyclic(i:I,j:I,k:I) : g[i,j] - g[j,i] + g[j,k] - g[k,j] + g[k,i] - g[i,k] = 0
    use flip(i,j)
    use flip(j,k)
    use flip(k,i)
    sum
end
```

```sh
tsr theory form.theory
tsr theory-deps form.theory Study.cyclic
tsr theory-impact form.theory SymmetricForm.swap
tsr theory-lean form.theory Study > Study.lean
lean Study.lean
```

Run from the repository with `node src/cli.mjs` in place of `tsr` if needed. The trace is **Study.cyclic → SymmetricForm.flip → SymmetricForm.swap**. The three applications of flip have different arguments. The full report retains all three in `uses`. The proof uses no diagonal assumption. Delete that axiom and the proof still checks. Delete swap and flip has a missing premise.

The swap equation quantifies over the two indices of **one fixed g**. Declaring a field as a binder of the axiom instead would postulate the equation for every such field, a much stronger statement. Symmetry alone does not make g a metric.

## Rules of scope

- Write one or more `theory Name` blocks closed by `end`. Parents follow `extends` in the header or on the next line. Separate multiple parents with commas. Declare them first. Independent theories can reuse names.
- A shared ancestor contributes one declaration through both branches of a diamond. Two independent declarations with the same name conflict on import. Shadowing objects and forward references are rejected.
- An `object` has type I (direction or index), R (element of a potentially noncommutative ring), or one to four ordered I slots in brackets, mapping into R. A field here is a component function, with no automatic coordinate transformation law.
- Declare equations with `axiom`, `lemma` or `theorem`. For fixed objects, empty parameter lists are allowed. Axioms have no proof body. A lemma or theorem needs a checked derivation. Use `def` for a parameterized definition.
- Use the [theorem language](Theorem-Language.md) for normalization, unfolding, instantiation, reversal, transport through unary functions and summing equations. A named axiom only enters a derivation by citation. Normalization never silently applies all available axioms.
- Each file has at most 32 theories and 32,768 characters. All scopes are checked even if you select one for Lean export. Selection defaults to the final block. The original .thm language remains separate.

## Read the evidence

The JSON format is `tensorscript/theories/1`. Each scope lists its parents, ancestors, declarations, premises and proof nodes. Qualified IDs use the original declaring scope. Source lines count from one.

| Field | Interpretation |
|---|---|
| assumptions | Ambient ring, calculus and explicitly requested commutation contracts |
| direct | Immediate named citations, deduplicated |
| directAxioms | Axioms cited by this step |
| viaLemmas | Additional premises reached through cited proofs |
| required | All named premises reached in this written derivation |
| unused | Visible axioms outside this proof |
| dependencies | Reachable claims including the target |

Impact reports list affected derivations. Withdrawal invalidates those scripts. A different proof might still succeed. No consistency, minimality or independence conclusion follows from reachability. A contradictory theory may have no model.

Lean export turns each required named premise into a local hypothesis. It never adds a global Lean axiom for a user equation. A theorem's type displays its mathematical premises. Lean's `#print axioms` reports foundational dependencies separately. Run Lean on the actual export before claiming verification. The translation itself has no general correctness proof.

## Does the proof just repeat its premise?

Try [the audit example](https://github.com/nemonesciat/TensorScript/blob/main/examples/audit.theory). Run `tsr theory-deps examples/audit.theory Audit.echo`. The named symmetry axiom is used through an intermediate lemma. The audit detects the same equation even with the equality reversed and bound indices renamed in positional order.

Two independent questions appear in `audit`.

- **restates** names reachable postulates with the same typed equation, allowing reversal and positional binder renaming. This catches a premise echoed through lemmas. It does not search all logically equivalent formulations.
- **withoutCitations** retries the goal without named premises. **reflexive** means the expressions are syntactically identical. **unfold** means one definition exposes the equality. **normalize** uses the ambient ring and any needed derivation rules. **commuting** also used the explicit commutation contract. **unresolved** means that test did not close. **limit** records a resource bound.

Compare Audit.cancel, which cites symmetry twice even though the ring laws suffice. The original trace still lists its citation. A diagnostic never discharges a missing proof. Circular references are rejected before a proof is accepted. A closed tensor wire may be an ordinary trace and has no truth value by itself. These tests are limited to equations and do not decide arbitrary logical tautologies.

## Planned visual tools

The Axiom Explorer will connect the selected conclusion to each cited lemma and premise. The diagram editor will allow matching an oriented equation to a typed portion of an expression. Both are design targets. See the [development plan](https://github.com/nemonesciat/TensorScript/blob/main/docs/AXIOMATICS.md).

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
