# Where TensorScript came from

TensorScript grew alongside [Tensor Space](https://github.com/nemonesciat/Tensor-Space), a visual workbench for tensor calculations. A useful way to understand the design is to ask what survives when a diagram is shared. An image preserves the picture. A program preserves named inputs, operations and the checks that someone else can run. The [white paper](https://github.com/nemonesciat/TensorScript/blob/main/paper/TensorScript.pdf) describes the design. The implementation has continued to evolve since that edition.

## Primary project records

The links below identify changes in the public source history. They document when an idea entered this implementation. The underlying mathematical constructions have a much longer history.

| Milestone | What it made possible |
| --- | --- |
| [Foundation](https://github.com/nemonesciat/TensorScript/commit/a2b4c86) | Exact integer execution, machine interchange and Lean export |
| [Named modules](https://github.com/nemonesciat/TensorScript/commit/e6b9ffc) and [functions](https://github.com/nemonesciat/TensorScript/commit/117ef69) | Distinguish spaces of equal dimension and trace repeated calculations |
| [Library](https://github.com/nemonesciat/TensorScript/commit/146fdf6) and [conditional proofs](https://github.com/nemonesciat/TensorScript/commit/8321b5e) | Reuse definitions and expose the assumptions of an implication |
| [General contractions](https://github.com/nemonesciat/TensorScript/commit/f68e6d9) and [finite claims](https://github.com/nemonesciat/TensorScript/commit/d7a7361) | Specify slot order, quantification and local arithmetic |
| [Named products](https://github.com/nemonesciat/TensorScript/commit/177bcc4) and [generic spaces](https://github.com/nemonesciat/TensorScript/commit/1c45031) | Group related objects and specialize a definition across ranks |
| [Formal words](https://github.com/nemonesciat/TensorScript/commit/3249b47) and [polynomial fields](https://github.com/nemonesciat/TensorScript/commit/4bba3ae) | Check cancellations and polynomial identities by different methods |
| [Real frames](https://github.com/nemonesciat/TensorScript/commit/b2060f4) and [connections](https://github.com/nemonesciat/TensorScript/commit/d67d7c5) | Compute curvature from differentiable metric expressions |
| [Feedback](https://github.com/nemonesciat/TensorScript/commit/28bcb78) and [tidal histories](https://github.com/nemonesciat/TensorScript/commit/77d334b) | Revisit state over time and compare nearby trajectories |
| [Measurement](https://github.com/nemonesciat/TensorScript/commit/42ae430), [metric derivatives](https://github.com/nemonesciat/TensorScript/commit/0e370a5) and [exterior calculus](https://github.com/nemonesciat/TensorScript/commit/4afa8ce) | Measure areas, follow covariant derivatives and compare oriented integrals |

## Arithmetic Tensor Geometry

The [ATG project](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry) motivates several examples. In [arithmetic.memory](Library-arithmetic-memory.md), keeping the original pairings of four maps gives AC + BD. Exchanging the second pair gives AD + BC. Subtraction leaves (A − B)(C − D). Distributivity proves the factorization even when the factors do not commute. A nonzero result indicates sensitivity to the pairing. Its value alone does not determine the entire original configuration.

[Paper XIV feedback](https://github.com/nemonesciat/TensorScript/blob/main/RECURRENCE.md) illustrates another distinction. An exact identity for an integer lift, a sampled trajectory of the real system and a theorem about an attractor are three different claims. Preserve the original paper, parameters and source alongside an illustration.

## How to cite a result

1. Record the source revision and the complete program. Include the evaluator, chosen bases, frame orientation, units and parameters.
2. Identify the evidence. An exact input check, a symbolic derivation, a numerical observation and a conditional theorem support different statements.
3. For numerical work, report the sampling rule, refinement and residual. For Lean, record the declaration, hypotheses, toolchain and successful check.
4. Cite the mathematical source for the claim as well as the software. Read the [integrity policy](https://github.com/nemonesciat/TensorScript/blob/main/MATHEMATICAL_INTEGRITY.md) and [software license](https://github.com/nemonesciat/TensorScript/blob/main/LICENSE).

Original TensorScript software is credited to nemonesciat. Separate publications retain their own terms.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.19.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
