# Exact scalar domains

Use `domain Rat` as the first statement to work over the rational numbers. Use `domain Int` for integers. Existing programs without a declaration retain integer semantics. Each program uses one domain throughout, including its dual spaces, contractions and functions.

## Try an exact pairing

```text
domain Rat
space V = 2
x : V = vector(1/2, 1/3)
f : V* = covector(2/4, 3/6)
answer = pair(f,x)
indexed = f[_i] x[^i] -> Rat
expected : Rat = scalar(5/12)
assert answer = indexed
assert answer = expected
```

The two products are 1/4 and 1/6. Their sum is 5/12. The pairing uses the dual space directly and needs no metric.

## Rational syntax

- Write signed integers or fractions such as `-7/12`. Each part accepts up to twelve digits. Decimal approximations are rejected. A negative denominator moves its sign to the numerator. A zero denominator is an error.
- Results are reduced fractions with positive denominators. Whole results print as integers, including zero. The program domain still determines their type. Stored components allow up to 256 digits each for numerator and denominator. Large intermediate denominators have a separate work limit.
- Use `div(a,b)` on two rational scalars. Concrete division checks b at runtime. For a symbolic divisor, declare assume nonzero(b) before division. A nonzero literal needs no assumption. The polynomial checker also accepts expressions reducing to nonzero constants. The Lean exporter requires an explicit premise for computed divisors.
- Multiply a tensor by a scalar with an indexed expression such as `y = c[] x[^i] -> ^i`. Use `mul` for scalar products. Rational programs reject integer valuation primitives and the floating point Workbench bridge.
- Use matching domains unless the law declares [explicit integer extension](Scalar-Extension.md). There is no automatic cross-domain conversion. The numerical chart and geometry evaluators have their own scalar rules.

## Run the conformance example

The [law](https://github.com/nemonesciat/TensorScript/blob/main/examples/conformance/rational.tsr) compares half of Ax plus a third of Ax with the action of (5/6)A. It also checks that half the trace agrees with division by two. The [sample](https://github.com/nemonesciat/TensorScript/blob/main/examples/conformance/rational-input.tsr) gives (17/42, −1/21) and 2/3.

```sh
node src/cli.mjs conform examples/conformance/rational.tsr examples/conformance/rational-input.tsr
node src/cli.mjs polynomial-lean examples/conformance/rational.tsr > Rational.lean
lean Rational.lean
```

The [conformance suite](Conformance.md) compares 27 exact components. Lean checks the two general identities for arbitrary rational inputs at the stated dimensions. The concrete export also emits a nonzero obligation for each division. Changing 5/6 to 4/6 yields two unequal coordinates on this sample.

## Interchange

Explicit declarations use `tensorscript/4` with a domain field, original source, named spaces, elaborated nodes and checks. Loading recompiles the source and checks all fields. Existing graph versions 1–3 retain their integer meaning. The tensor IR and [finite evidence](Finite-Evidence.md) use domain labels integer and rational. Keep canonical fractions as strings when exchanging data.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
