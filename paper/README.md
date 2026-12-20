# TensorScript · From indexed expressions to inspectable evidence

[Read the twelve-page white paper](TensorScript.pdf). Edition two adds five design pages and a release plan to the baseline of TensorScript 0.7 and Tensor Space 0.38.

## Rebuild

Use Python 3 with ReportLab 4.4.10. Run `python paper/whitepaper.py` from the repository root. The program reads ROADMAP.md and three examples from the checkout and writes TensorScript.pdf in the same folder as the generator. For the exact example inputs from this edition, use the [0.7 source revision](https://github.com/nemonesciat/TensorScript/tree/d7a73612a876dfd7b55203191cd49cb47379ab93).

## Experiments

- [Ricci contraction](../examples/ricci.tsr)
- [Existential and universal checks](../examples/logic.swap.tsr)
- [Integral replication](../examples/replication.bounds)

The formal claims in this note concern computations and order implications with the indicated inputs. The compiler has no formal correctness proof.
