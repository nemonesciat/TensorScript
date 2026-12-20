# TensorScript · From indexed expressions to inspectable evidence

[Read edition three](TensorScript.pdf) · [Previous edition](https://github.com/nemonesciat/TensorScript/blob/bc7c92560a1deb41dec74b29dd87549f5a9b14d7/paper/TensorScript.pdf)

This twelve-page edition covers TensorScript 0.11.2 and Tensor Space 0.44. The worked examples link to the [source baseline](https://github.com/nemonesciat/TensorScript/tree/bc7c92560a1deb41dec74b29dd87549f5a9b14d7). Page 10 derives the arithmetic index law and gives a counterexample for rank defect.

## Rebuild

Use Python 3 with the Typst bindings. Run these commands from the TensorScript root.

```
python -m pip install typst==0.15.2
python paper/whitepaper.py
```

The generator uses bundled fonts, reads code excerpts from examples and rejects compiler warnings. Edit main.typ for content and design.typ for typography. The projection plates show the two products and their difference from the Projection order experiment.

## Reproduce

Use Node 24. Run npm ci and npm run verify, then follow page 12. The optional Lean tests require the toolchain described in the [repository guide](../README.md). Removing the backward assumption on page 11 deliberately produces a countermodel. No compiler correctness proof is claimed.
