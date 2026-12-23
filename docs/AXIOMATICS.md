# Mathematical theories and visual proof development

A1 and A2 start with the typed equation language. The [reference](../wiki/Axioms.md) documents the executable fragment. This plan extends the [existing roadmap](../ROADMAP.md). The following interfaces are proposals.

## A3 · Axiom Explorer

Use one movable studio pane with a theorem picker, a central dependency graph and an inspector that can collapse into a bottom sheet. Default to the selected proof. Show inherited but unused laws only on request. Keep an ordered text outline available at every width.

```text
ParallelForm   /   cyclic                [Inspect] [Experiment]
──────────────────────────────────────────────────────────────
Premises             Lemmas                   Conclusion
◇ swap ──────────── ▣ antisymmetricPart ─ ×3 ─ ● cyclic
  SymmetricForm        ↳ three applications
──────────────────────────────────────────────────────────────
Available, unused    ◇ constant     ◇ diagonal
Selected edge        flip indices  (i,j)   (j,k)   (k,i)
```

1. Import a checked theories/1 report by revision. Use qualified IDs for layout, with separate occurrence IDs for repeated applications. Highlight the shortest route on hover or focus and expand all routes on selection. An edge reveals the exact use, order, reversal, transport and source line. Use distinct text, shapes and line styles in addition to color.
2. Give ambient structures, named premises, proved statements and Lean verification different badges. Never present a cited axiom as a proved lemma. Show the theorem signature and independent checker status side by side.
3. Withdrawing a premise creates a reversible branch. Mark dependent steps blocked and show the first broken use. Leave the original proof untouched. A blocked proof supplies no counterexample. Restoring a premise replays the branch. An alternative proof is a separate derivation of the same goal.
4. Preserve scroll, pane positions and selected nodes independently of mathematics. Invalidate evidence on edits. Bind imported verification to the exact source, target, exporter, checker revision and result. Keep keyboard traversal, search, a compact outline and full-screen focus.

Represent a restated premise with a dotted return arc to its original axiom. Keep this overlay outside the directed proof graph. Use separate badges for reflexivity, one-step unfolding and closure under algebraic laws. Selecting a badge should compare the written proof with the citation-free check and explain any remaining ambient assumptions. A circular proof is a rejected dependency edge. A closed contraction is a tensor operation and never earns a proof badge from its shape.

Acceptance fixture: in metric.theory, withdrawing swap blocks antisymmetricPart and cyclic but leaves transported and telescope available. Withdrawing diagonal leaves every derivation available. A shared ancestor appears once. Editing an argument invalidates previous verification even when graph edges look unchanged.

## A4 · Diagrammatic rewriting

Show the original and candidate in synchronized panes, with a rule palette and a replay strip. A user selects an occurrence, chooses a direction and sees the proposed substitution before committing. Provide a keyboard equivalent for every drag.

1. Begin with one equation applied to a whole typed term. Next permit transport through a declared unary context, as supported by the current checker. For g[i,j] → g[j,i], highlight both ordered ports, show i and j bindings, and label the swap premise. Show reverse use as a directed step.
2. Reject mismatched sorts, captured indices, implicit slot permutations, changed free boundaries and illegal reordering of noncommuting factors. Arbitrary subgraph rewriting needs typed context and contraction congruence proofs first. Never equate the component-field syntax with a covariant tensor transformation without a checked bridge.
3. Record source revision, occurrence path, rule ID, direction, substitution, discharge of conditions, before and after expressions, and parent proof step. Recompute each result on replay. Layout edits must preserve the expression. Branches retain their witnesses before normalization.
4. Add signed symmetry, distributivity and cyclic rewrites only with explicit treatment of signs and multiple output terms. Reuse the guided Bianchi lab as regression fixtures. Generalize cancellation only after the rule checker validates each move.
5. Export the checked theory, replay history and conditional Lean theorem. A3 consumes the same proof edges. Charge arithmetic work, path length, proof area and peak intermediate size separately. Never infer optimality from a successful replay.

Acceptance fixture: apply swap to three distinct occurrences, cancel the resulting differences, undo one move, withdraw swap and verify the remaining obligation. Reject a changed slot, an outdated proof and an unsupported rule. Check the regenerated Lean file independently.

## Longer horizon

A5 investigates finite countermodels and independence within explicit domains. A6 isolates certificate replay from search and presentation. A7 specifies the semantics and Lean correspondence for each supported theory. A8 studies proof geometry, path rewrites and arithmetic cost. Keep constructive and classical dependencies visible. Dependent tensor families, quotients and higher equality witnesses remain research directions. Preserve proof scripts as data even where propositions are proof irrelevant.
