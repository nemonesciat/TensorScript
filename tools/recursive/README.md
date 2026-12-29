# Recursive vocabulary laboratory

From the TensorScript root with Node 24, run

    node --experimental-strip-types tools/recursive/run.mjs tools/recursive/example.json
    node --experimental-strip-types --test tests/recursiveVocabulary.test.mjs
    node --experimental-strip-types tools/recursive/run.mjs > results.csv
    node --experimental-strip-types tools/recursive/run.mjs --fresh > fresh.csv

Supply one to eight earlier programs as history and a new word of 1–16 letters L and R. These are upper and lower unit shears in left-to-right matrix product order. The example builds LR, doubles it three times by referencing the preceding name, then uses an eight-letter name between new boundaries. The returned source runs as ordinary TensorScript. A separate integer recurrence supplies the expected matrix. Names are local and can be saved as the bank JSON together with the word.

The host enumerates adjacent pairs in optimal parses. Each row of the gain matrix records how many tokens one new name would save on each history word after optimal reparsing. TensorScript computes the row totals by contraction against ones. The host picks the largest total above one, breaking ties by first encounter, up to four times. The resulting straight-line program uses ordinary compose and assert. This is a vocabulary extension in generated source. The TypeScript driver remains responsible for search and policy.

The experiment charges reusable matrix products separately from the cost of scoring. The standalone replay reconstructs everything for an audit. Consult [Paper LXXXVI and data](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/tree/main/notes/recursive-vocabulary) for limits, controls and the separate scalar account.
