# Evolving a three-rule vocabulary

Run from the repository root with Node 24. No training, network or model required.

    node --experimental-strip-types tools/vocabulary/run.mjs tools/vocabulary/example.json
    node --experimental-strip-types --test tests/vocabulary.test.mjs
    node --experimental-strip-types tools/vocabulary/run.mjs > paired.csv
    node --experimental-strip-types tools/vocabulary/run.mjs --fresh > fresh.csv

Give the planner a history of input and target tables and one query pair. Each array lists 25 residues in order 5x+y. The task is to find a program connecting two known operations. In the example the planner selects SA from the history and reuses it on a different input. A null word means search missed within its active bank.

S squares the current value, A adds x and M multiplies by y modulo five. We enumerate compositions up to length two and compare them on all 125 triples. The exact planner minimizes empirical search loss (six for a miss, otherwise total expanded length through first hit) over at most three distinct words. It can omit a last word that would only tie a miss. The query never enters this decision. Save the returned programs for replay with finiteEvidence. Each chunk checks up to three concrete integer equalities to respect the language definition limit. Check the residues against the requested tables when importing an external certificate.

The experiment changes active words between batches. Every successful rolling and four-example answer is checked again from integer lifts after the run. The bulk replay uses JavaScript. The example path also runs the TensorScript compiler and checker. This is a bounded synthesis tool alongside the existing language. It never mutates the parser or the primitive alphabet.

[Paper, accounting and data](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/tree/main/notes/evolving-vocabulary)
