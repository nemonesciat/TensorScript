# How a program runs

## From text to a graph

Use one statement per line. A hash starts a comment. Exact names are case-sensitive, begin with an ASCII letter and have up to 32 letters, digits or underscores. Declare spaces, imports, structures and functions before top-level calculations. Each binding is immutable and refers to earlier names. The graph is acyclic.

1. **Parse and type.** The compiler checks names, arities and variance. The upper slot of a map is its output. Its lower slot accepts an input. Distinct spaces remain distinct even if both have rank two.
2. **Expand.** A nested argument is computed before the enclosing call. Each call receives its own local names. A library origin records the entry and step. Generic parameters specialize to declared spaces.
3. **Plan contractions.** The output index list determines the free coordinates and their order. Repeated upper and lower indices run through the corresponding basis. The last slot changes fastest.
4. **Evaluate or derive.** Concrete integer components use exact arithmetic with explicit resource limits. Formal maps use signed ordered words. The [chart](Charts.md), [frame](Frames.md) and [proof map](Bounds.md) evaluators have separate input languages.

## Debugging a component

Run `node src/cli.mjs debug examples/nested-jacobi.tsr J` for the path to J. A dotted debugger name identifies an expansion, while sample.point in [probe.tsr](https://github.com/nemonesciat/TensorScript/blob/main/examples/probe.tsr) is a declared structure field. Only the latter is a source-level projection.

Use Node 24 with `node --experimental-strip-types --input-type=module` and supply the following JavaScript on standard input from the repository root.

```js
import { readFileSync } from 'node:fs'
import { compile, evaluate, explain } from './src/core.ts'
const p = compile(readFileSync('examples/pullback.tsr', 'utf8'))
console.log(evaluate(p).values.left)
console.log(explain(p, 'y', 0))
```

The first row gives 1·2 + 2·1 = 4. The API takes a zero-based flat offset. Workbench labels begin at one. For a mismatch, check the order of factors, the types of every summed index and the output order before changing the numbers.

## Public objects and interchange

| Object or function | Meaning |
| --- | --- |
| Space, Slots, Kind | A named rank, ordered variance information and the class of value |
| Node | A named calculation with operands, source line and optional call stack, origin or wiring |
| Program | A graph of definitions and requested comparisons, with optional spaces and original text |
| Check | A comparison, finite quantifier or formal request |
| Result | Decimal-string component arrays by name and check booleans in statement order |
| compile, readProgram | Parse source or validate a serialized graph. Version 3 recompiles its source for comparison. |
| print, evaluate, explain | Recover a program, calculate its values or inspect one component |
| derive, normalText | Compute a formal expansion and display a normal form |
| FieldProgram, compileFields, sampleField | Compile polynomial fields and evaluate chart components at a point. Finite differences can be compared with derivatives. |
| Frame, Slot, Tensor, geometry | Evaluate numerical tensors and metric data on named coordinate frames |
| ProofMap, parseMap, analyze | Parse conditional statements and find proof paths or witnesses |

The original tensorscript/1 format stores the fixed-size graph. Version 2 adds named spaces. Version 3 preserves source and expanded structure. Printing an older graph can canonicalize notation. Chart reports use tensorscript/fields/1 and the reader rebuilds the calculation from source. Geometry command output records sampled data. Keep the .tsr file for rerunning it.

## Outside the source grammar

These are host functions. Call them from JavaScript or TypeScript. See the [implementation directory](Implementation.md) for signatures and code.

| Family | Operations and interpretation |
| --- | --- |
| Recurrent systems | advance computes the whole next state before replacing any current input. replay includes tick zero and accepts up to 32 updates. [Example](https://github.com/nemonesciat/TensorScript/blob/main/RECURRENCE.md) |
| Projections | dissectionSource emits integer numerators for a line and its complement. compareRoutes cross-multiplies the denominators to compare ordered paths. [Derivation](https://github.com/nemonesciat/TensorScript/blob/main/LANGUAGE.md#slot-dissection) |
| Geometry | manifold builds the local metric model. geodesic transports a vector with a trajectory. parallelLoop transports around a coordinate loop. [Geometry guide](https://github.com/nemonesciat/TensorScript/blob/main/docs/GEOMETRY.md) |
| Dynamics | tidalHistory evaluates a timelike bundle. relief builds Gaussian metric perturbations. [Tides](https://github.com/nemonesciat/TensorScript/blob/main/TIDES.md) · [Metric sculpting](https://github.com/nemonesciat/TensorScript/blob/main/RELIEF.md) |
| Feedback | step updates the angle and memory. fiber approximates a past branch. sampledLift links a numerical state to an integer calculation. [Research context](Provenance.md) |

## Limits and verification

The named exact dialect allows 12 spaces, rank 1–8, 40 expanded nodes and 20 assertions. Integer components have a 256-digit limit. General wires are capped at 16 factors and one million weighted visits. Formal expansion limits include 512 terms per node and 64 factors per word. Each evaluator has its own limits. [Detailed specification](https://github.com/nemonesciat/TensorScript/blob/main/LANGUAGE.md)

A Workbench projection is a visualization path for compatible objects. Retain the exact program to preserve information. For a supported Lean export, run `node src/cli.mjs lean examples/distribute.tsr > Distribute.lean`, then `lean Distribute.lean`. Inspect the quantifiers and hypotheses before reporting a result. [Lean guide](https://github.com/nemonesciat/TensorScript/blob/main/docs/LEAN.md)

The [CLI](Commands.md) uses exit code 1 for failed checks or open goals and 2 for invalid requests. If two operations have the same name, check the first declaration and the selected command. For example, a polynomial chart accepts sin only as a possible coordinate name, whereas a frame supports the trigonometric function.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.23.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
