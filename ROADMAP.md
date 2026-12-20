# Development plan

**Long-term goal.** A mathematician can express a construction once, inspect its dependencies, run it, share the inputs and attach independently checked evidence.

| Stage | Language work | Tensor Space counterpart | Acceptance test |
| --- | --- | --- | --- |
| 0.1 foundation | Integer maps, vectors, typed JSON and Lean export | Editor, trace, insertion | Exact round trips, negative tests and an independent proof |
| 0.2 | Named spaces, dimensions, duals and variance | Inspect ports and show type mismatches | Reject an invalid contraction of equal-sized but unrelated spaces |
| 0.3 · Functions | Typed parameters, composition and local scope | Inspect expanded calls and source lines | No variable capture, reproducible inlining |
| 0.4 · Library | Offline imports and exact examples | Search, inspect and insert | Each import agrees with its editable source |
| Interchange | Supported reverse schematic translation and versioning | Synchronized edits | Same typed graph after supported round trips |
| Debugging | Breakpoints, watches and execution history | Linked component traces | A dependency change invalidates stale evidence |
| Tensor algebra | Indexed tensors, contraction, permutations, symmetries | Penrose diagrams and sheets | Compare against direct enumeration |
| Arithmetic | Rationals, prime fields, valuations and ATG fixtures | Arithmetic workshops | Exact examples and explicit precision loss |
| Proofs | Quantified declarations, rewrite rules, Lean correspondence | Visual proof steps | Verified exported statements with assumptions and source mapping |
| Distribution | Versioned modules, catalog and machine API | Shareable projects | Reproduce a pinned dependency graph offline |
| Geometry | Complex domains, fields, derivatives and charts | Quantum and spacetime labs | Validate coordinate changes and numerical errors |
| Optimization | Alternative evaluators and parallel execution | Larger models | Agreement with the reference evaluator under a stated error contract |

Continue visual and research development alongside the language. Each milestone should ship a small experiment, user guide, negative example and regression tests. Existing Tensor Space projects remain readable. Advance by evidence rather than fixed dates.

## From components to fields

Extend the type system first with lists of named upper and lower slots, alternating blocks and basis changes. Then add coordinate charts and derivative data with explicit units and domains. Distinguish supplied components, exact differentiation and numerical approximations. Connections need their own transformation law. Use one contraction graph for index notation, diagrams and numerical evaluation. Compare results across charts and require explicit assumptions for each theorem.
