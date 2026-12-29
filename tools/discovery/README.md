# A compiler that selects its search checks

Run from the TensorScript checkout with Node 24. No model or training needed.

    node --experimental-strip-types tools/discovery/run.mjs tools/recursive/example.json
    node --experimental-strip-types tools/discovery/run.mjs tools/recursive/example.json --lean > GeneratedBank.lean
    node --experimental-strip-types tools/discovery/run.mjs > results.csv
    node --experimental-strip-types tools/discovery/transfer.mjs > transfer.csv
    node --experimental-strip-types --test tests/discoveryGuard.test.mjs

In the ATG book lean directory, run lake build ATG.DiscoveryGuard then lake env lean path/to/GeneratedBank.lean. Each standalone generated file represents one snapshot. Keep different snapshots in separate namespaces when combining files. Generation alone gives no guarantee that a proof was checked.

## The example

The compiler sees historical programs of upper and lower shears. It calls the ordinary recursive invention engine with a choice of four ways to measure a proposed pair's savings. It uses TensorScript contractions to select the cheapest measured method at each bank size. The example calibrates and demonstrates on the same history. In the benchmark, batches zero and one pay calibration costs and the next fourteen use the resulting policy without retuning. The transfer script evaluates a fixed policy selected after inspecting the first study.

Digits 0 through 3 mean exhaustive, absent substring, interval packing and packing with a suffix potential. If the shortcut cannot certify the exact answer, the compiler reparses. The optional callback in invent is a trusted host interface. Use discover to restrict choices to the four built-ins. Never substitute an arbitrary estimator in a proof.

The TypeScript driver chooses candidate rules and emits ordinary TensorScript. A name denotes a concrete expansion only in its original dictionary. Preserve the emitted source or the complete ordered bank and its primitive interpretation. Timings in microseconds exclude independent replay and CSV writing. See [Paper LXXXVII, formal scope and ledgers](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/tree/main/notes/discovery-guard).
