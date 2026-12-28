# Can Qwen invent a useful rewrite?

Consider (x+y)+(x−y) modulo four. Qwen proposed 2*x. TensorScript checked every assignment, then reused that equality as a subexpression in larger problems. This is bounded program synthesis. The algebra and grammar were supplied, and the model produced the operands and operator.

[Run the experiment and inspect evidence](https://github.com/nemonesciat/TensorScript/tree/main/tools/rewrite) · [Checker](https://github.com/nemonesciat/TensorScript/blob/main/src/rewrite.ts) · [Tests](https://github.com/nemonesciat/TensorScript/blob/main/tests/rewrite.test.mjs)

## Three different questions

- **Is the rule true?** Seven of 32 proposals were valid, covering three distinct source expressions. Exhaustive search could simplify six of the eight sources. The finite checker rejected the rest with witnesses.
- **Is it cheaper?** In 32 fresh contexts the three accepted rules cut the total number of arithmetic operations from 128 to 104. Checking and storing the rules cost extra. This small run did not establish a net efficiency gain.
- **Does Qwen benefit?** The raw and rewritten prompts both scored 11/32. Two gains cancelled two regressions. Using the first verified expression from exhaustive search scored 13/32 at the same inference budget.

The verifier can also check an identity after substituting expressions for its variables. All 48 such checks passed. A substitution is sound because every expression evaluates to one of the four residues already covered by the original proof.

## Why allow temporary errors?

One proposal for x*y+4*x was 1+3. It agrees at eight of sixteen points. Any repair sequence that changes exactly one of the three characters per step must reach at least fourteen errors before it reaches an exact expression. A verifier can keep intermediate candidates in a separate search space and admit only checked identities to the reusable library.

These observations concern a small finite language. The interesting next test is to predict, on fresh families, which equivalent expression a frozen model will evaluate most reliably. The [archive](https://github.com/nemonesciat/TensorScript/blob/main/tools/rewrite/README.md) includes the comparisons, limitations and literature.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
