# Architecture and integration decisions

## One worked example through the system

A reader writes `left = apply(sum,x)`. The parser looks up sum and x, verifies the map and vector kinds, and records their names as dependencies. The integer evaluator computes three dot products. The debugger follows those same dependencies backwards. The Workbench exporter generates an apply node, while Lean receives a definition using act. Public entry points revalidate incoming graphs.

| Boundary | Owner | Contract |
| --- | --- | --- |
| Public API and wire formats | src/core.ts | Source and JSON share the same type checker |
| Language frontend | src/language/parser.ts | Line parsing, declarations and scope |
| Generic specialization | src/language/generics.ts | Match signed axes, substitute simultaneously and rebuild sizes before execution |
| Dimension comparison | src/sweep.ts | Recompile each row independently and retain diagnostics |
| Call expressions | src/language/expressions.ts | Split arguments, check literals and arity, emit dependencies before consumers |
| Named products | src/language/products.ts | Check field types and resolve only explicitly declared projections |
| Proof maps | src/proofs/bounds.ts | Separate partial order checker, countermodels and explicit conditional Lean theorems |
| Offline library | src/language/catalog.ts and imports.ts | Specialize declared spaces and parse ordinary source with module and step provenance |
| Typed functions | src/language/functions.ts | Check signatures and instantiate local templates with fresh names |
| Shared syntax | src/language/syntax.ts | Operation names and type annotations |
| Ordered slots | src/language/wire.ts | Infer free and contracted axes and enumerate operand offsets |
| Cross-domain definitions | src/language/domains.ts, local.ts | Ordinary library programs and supported exact local arithmetic |
| Concrete obligations | src/lean-components.ts | Integer expressions and checked divisibility witnesses |
| Index notation | src/language/indices.ts | Lower checked index patterns into standard calls |
| Mathematical types | src/language/types.ts | Slots, dimensions and contraction rules |
| Ordered symbolic algebra | src/symbolic.ts | Expand typed map paths, retain term origins and pair only identical words with opposite signs |
| Exact runtime | src/language/runtime.ts | Row-major products and component dependencies |
| Command line | src/cli.mjs | Files or stdin, diagnostics on stderr |
| Workbench projection | src/bridge.ts | Editable node expressions, guarded integer precision |
| Lean generation | src/lean.ts, src/lean-named.ts | Standalone definitions and obligations |
| Editor, file controls, inspector | Tensor Space src/views/tsr-ui.ts | Calls the pinned core, keeps drafts separate from results |

The runtime has no graphical dependencies. Node runs TypeScript with type stripping. The editor bundles the same portable modules for offline use. Tensor Space records the upstream commit and file hashes. Upgrade them together and run both test suites.

## Audit of existing Tensor Space 0.31

- The schematic engine already implements named nodes, functions, sheets, reconnection and numerical evaluation. Preserve it for existing projects. Map addition and subtraction use plus and minus there. Vector subtraction lowers to scale followed by add.
- The quantum editor supports complex two-qubit states, mutable assignments and tolerance-based checks. Its semantics differ from immutable integer calculations. Keep both editors available while designing a complex domain.
- The Model expression parser samples real functions on charts. The arithmetic labs use exact finite experiments. Future adapters must identify the coefficient domain and evaluation policy.
- The proof studio supports symbolic transformations and replay. Existing Lean imports and the new exporter have different trust boundaries. A generated file alone carries no verification status.

A bridge prefixes names by node number, checks stored components and bounds the sum of absolute terms of each dot product against the safe integer range. It embeds smaller maps in the upper left with zero padding. Named-space distinctions are lost in the numerical copy. Dimensions above three and sums of covectors or scalars stay in the exact trace. It can conservatively reject an otherwise small result. Assertions stay in TensorScript. Translation can expand a subtraction into two nodes, so the 48-node Workbench limit also applies to generated programs.

## Repository boundary

TensorScript versioning is independent of the Tensor Space interface. ATG examples should use public fixtures and identify which statement they illustrate. Private notes and local paths do not belong in portable programs.

## Reviewing a language change

Start with the grammar in LANGUAGE.md. Trace a good input and a nearby invalid one through the module table above. Keep static imports inside src/language local and its runtime dependency graph acyclic. The architecture test checks these rules during verification. Put presentation, file access and proof export outside the language directory.

A new operation needs a typing rule, an exact interpretation, an explanation of its domain and an explicit export policy. Compare a small numerical example with a hand calculation. Test malformed graphs as well as bad source. For a new proof translation, record what is quantified, how witnesses are obtained and which assumptions enter the generated declaration. Run the pinned Lean checker before publishing.

For 0.8, follow examples/nested-jacobi.tsr through expressions.ts and functions.ts, then compare tests/nested.test.mjs with the independently checkable instances in tests/calculus.test.mjs. See tests/products.test.mjs for field privacy and variance checks. The four scripts in the Tensor Space Definitions menu are generated from the pinned checkout.

## Coordinate fields

The field front end in `src/fields/calculus.ts` compiles a chart into ordered nodes. Each derivative has one signed component plan interpreted over sparse polynomials and over centered samples of its input. The private evaluator cache follows node lifetime. Import recompiles source and discards cached claims. See [Fields](docs/FIELDS.md).
