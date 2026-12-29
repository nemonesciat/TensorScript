# Recursive discovery experiments

[Paper XC, data and audit](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/tree/main/notes/discovery-geometry) · [Implementation](../../src/discoveryGeometry.ts)

From the root under Node 22.18 or newer, write stdout to UTF-8 files.

```sh
node --experimental-strip-types --test tests/discoveryGeometry.test.mjs tests/lemmaPlanning.test.mjs
node --experimental-strip-types tools/discoveryGeometry/run.mjs > streams.csv
node --experimental-strip-types tools/discoveryGeometry/transfer.mjs > transfer.csv
node --experimental-strip-types tools/discoveryGeometry/pairs.mjs > pairs.csv
node --experimental-strip-types tools/discoveryGeometry/reverse.mjs > reverse.csv
```

The host enumerates dictionaries, computes optimal tilings and performs bounded bidirectional search. TensorScript contracts proof scores and verifies the resulting identities as matrices. Every returned proof replays through primitive addition. Only reverse.mjs uses frozen model measurements from the [previous experiment](../lemmas/). No training, model server or private data required.

For example, discover(Array(8).fill('LLRRL'), 'recursive') chooses a short name and then a word of length five. Passing the library in reverse order to prove tries the newest word first. geometry(lib, []) optionally appends the entire 120 by 120 directed distance table to the supplied empty array, with diagonal zeros included. Never pass this evaluation table to the selector.
