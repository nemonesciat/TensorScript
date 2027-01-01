# TensorScript

TensorScript is a language for writing tensor calculations and stating equalities between them. A program names the spaces its tensors belong to, specifies how their indices interact and records which results should agree. The compiler checks the types and builds a graph of the calculation. You can evaluate that graph on concrete data or reason about its entries as symbols.

The TensorScript reference manual begins with [Volume I, the exact tensor language](MANUAL.md). [Volume II, mathematical extensions](MANUAL-II.md), follows a single metric through rational solving, modular arithmetic, geometry and proof, and compares exact derivatives with numerical estimates.

[Volume III](MANUAL-III.md) studies the cost of moving information. It uses traces to decide which question to ask and how much of the answer must travel.

For a CPU input and GPU output, try `node src/cli.mjs chain-placement examples/chain.json`. [Chapter 4](MANUAL-III.md#4-where-should-a-tensor-calculation-cross-a-device-boundary) compares upload size with execution time.

## One map, two ways to measure a vector

Let $A:V\to W$ be a linear map, $x$ a vector in $V$, and $f$ a linear measurement on $W$. Suppose we want the number $f(Ax)$. We can send the vector through $A$ and measure the result. We can also pull the measurement back along $A$ and apply it directly to $x$.

$$
f(Ax) = (f\circ A)(x).
$$

The distinction matters when $A$ and $f$ stay fixed while $x$ changes. In the second calculation we can compute $f\circ A$ once and reuse it.

```text
space V = 2
space W = 3
A : V -> W = matrix(1,2, 0,1, -1,3)
x : V = vector(2,1)
f : W* = covector(3,-2,1)
y = A[^i,_j] x[^j]
g = f[_i] A[^i,_j]
left = pair(f,y)
right = pair(g,x)
assert left = right
```

In `A[^i,_j] x[^j]`, the repeated index `j` is summed over the input space $V$. The free index `i` belongs to $W$. In `f[_i] A[^i,_j]`, the sum runs over $W$ instead, leaving a covector on $V$. The same two lines can be written `y = apply(A,x)` and `g = pull(f,A)`.

With Node.js 24, run the [example](examples/pullback.tsr) from the repository root.

```sh
node src/cli.mjs run examples/pullback.tsr
```

| Binding | Type | Value |
| --- | --- | --- |
| `y` | `W` | (4, 1, 1) |
| `g` | `V*` | (2, 7) |
| `left` | `Int` | 3 × 4 − 2 × 1 + 1 × 1 = 11 |
| `right` | `Int` | 2 × 2 + 7 × 1 = 11 |

## What the language checks

**Types.** A map has a source and a target. Even if we set both dimensions to two, `pair(f,x)` would still be ill-typed. The declaration of `f` says it measures vectors in `W`, and `x` belongs to `V`. The map supplies the missing relationship.

**Values.** The assertion above checks the two integers computed for these inputs. A false equality and an ill-typed expression have different meanings. In the first case both sides have values we can inspect. In the second the compiler rejects the calculation.

**Identities.** Replace the three literal definitions with `symbol A : V -> W`, `symbol x : V` and `symbol f : W*`. The [symbolic version](examples/pullback-symbolic.tsr) keeps the two contractions and the assertion unchanged.

```sh
node src/cli.mjs algebra examples/pullback-symbolic.tsr
```

Both sides expand to the same six monomials. Their difference is the zero polynomial, so the equality holds for every integer assignment at the declared dimensions. The general identity follows from the definition of composition. The symbolic run itself fixes the dimensions at two and three.

## Reading the project

The [intermediate language](wiki/Exact-Core.md#6-the-intermediate-language) records the inputs, dependencies and output slots of both calculations. Use `node src/cli.mjs ir examples/pullback.tsr` to inspect it.

The [language reference](LANGUAGE.md) describes the additional source forms and their limits. The [wiki](https://github.com/nemonesciat/TensorScript/wiki) includes worked programs and the wider mathematical library.

TensorScript is experimental. Its exact tensor language, proof systems and numerical geometry tools have different standards of evidence. The [mathematical integrity guide](MATHEMATICAL_INTEGRITY.md) explains how to interpret their results.

[Run the development checks](CONTRIBUTING.md) · [MIT license](LICENSE)
