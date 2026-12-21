# Scalar extension and nonzero assumptions

An integer matrix can have a rational inverse. For example, the matrix with rows (3,1) and (1,1) has determinant 2. Its inverse has rows (1/2,−1/2) and (−1/2,3/2). The canonical inclusion ℤ → ℚ lets us check both products over ℚ while keeping the integer origin of the entries.

## Start with a scalar

```text
domain Rat
d : Rat = fromInt(-3)
assume nonzero(d)
x = scalar(5/7)
y = div(x,d)
recovered = mul(y,d)
assert recovered = x
```

The value of y is −5/21. Set d to zero and evaluation stops at the assumption, even if a later simplification would cancel the divisor.

## Bind an integer tensor

In a rational law write `symbol A : End(V) from Int`. The slots still name V and its dual. Each component is an integer embedded into ℚ. The Lean export binds Int variables and explicitly casts them into Rat.

- When every symbol declares this extension, the sample can be a typed integer program containing one literal for each symbol.
- For mixed inputs use a Rat sample. Bind each extended symbol to a typed, top-level `fromInt(...)` literal. Write the other inputs in the usual rational syntax.
- Use signed integers of up to twelve digits in fromInt. The constructor rejects fractional syntax, including 4/2. Slot order, named spaces, variance and dimensions must agree. No conversion back to Int is inferred.

## Check a two-sided inverse

The [inverse law](https://github.com/nemonesciat/TensorScript/blob/main/examples/conformance/inverse.tsr) computes d = ((tr A)² − tr(A²))/2 and B = ((tr A)I − A)/d in dimension two. It checks AB = I and BA = I under the premise d ≠ 0. Run it with the [integer sample](https://github.com/nemonesciat/TensorScript/blob/main/examples/conformance/inverse-input.tsr).

```sh
node src/cli.mjs conform examples/conformance/inverse.tsr examples/conformance/inverse-input.tsr
node src/cli.mjs polynomial-lean examples/conformance/inverse.tsr > Inverse.lean
lean Inverse.lean
```

The [metric example](https://github.com/nemonesciat/TensorScript/blob/main/examples/conformance/metric-dual.tsr) contracts an alternating array with the metric to form its adjugate. It lowers a rational vector to a covector and raises it back. The [mixed sample](https://github.com/nemonesciat/TensorScript/blob/main/examples/conformance/metric-dual-input.tsr) has determinant −3. This example uses symmetry and nondegeneracy without requiring positive definiteness.

## Scope of a premise

Declare `assume nonzero(d)` once on an earlier, named Rat scalar before division and before any claims. Assumptions apply to the whole program. Use separate programs for claims with different hypotheses. The checker does not infer that a product is nonzero from assumptions about its factors.

| Method | What happens to d ≠ 0 |
| --- | --- |
| Exact evaluation | Checks the value. An excluded sample raises an error, distinct from a false equation. |
| Symbolic algebra | Keeps numerator and denominator polynomials and compares by cross multiplication. A zero numerator in a residual means equality on the stated domain. Identically zero premises are rejected. |
| Finite evidence | Records the name, line and exact value of the guarded scalar for replay. |
| General Lean export | Includes d ≠ 0 as an explicit hypothesis. A successful proof is conditional. |
| Concrete Lean export | Generates separate nonzero obligations for the supplied values. |

The exporter uses the declared dimensions. This first extension covers ℤ → ℚ and scalar nonvanishing. The inverse and metric constructions are executable two-dimensional examples. General matrix inversion, automatic inference of denominator conditions and user-defined field extensions remain open.

See [scalar domains](Scalar-Domains.md) and [mathematical conformance](Conformance.md).

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
