# Independent review brief

Start with the [opening calculation](examples/distribute.tsr). Compare its [typed graph](examples/distribute.json) to the [Lean translation](lean/distribute.lean). Repeat the test with subtraction on the right. Report an input, expected behavior, observed behavior and severity for each discrepancy.

1. Can the JSON reader accept a graph the source reader cannot represent? Try altered kind tags, forward references and large integers.
2. Does composition order agree across the integer runtime, numerical projection and Lean?
3. Can any accepted Workbench projection silently round a product or partial sum?
4. What evidence would establish that the translator preserves semantics? Distinguish this from checking individual theorems.
5. Can a mismatch between equally sized spaces bypass the checker through index notation, JSON or a one-dimensional axis?
6. Can a new reader locate the wrong input in the failed example without learning compiler terminology?

The current release intentionally omits arbitrary rank, general function definitions, automated theorem proving and reverse import of arbitrary Workbench graphs.
