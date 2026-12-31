# Reading TensorScript

The [exact core](Exact-Core.md) defines the grammar and typing rules. This page compares the spellings used in different parts of the language.

## Notation at a glance

| Sign | Interpretation | Example |
| --- | --- | --- |
| `#` | Start a comment | `# unit sphere` |
| `:` | Give a type or introduce a quantified equation | `x : V` |
| `=` | Bind an immutable name or compare two sides of a claim | `a = scalar(2)` |
| `V*` | Dual space | `f : V*` |
| `V -> W` | Map with input V and output W | `A : V -> W` |
| `[V V* W*]` | Ordered tensor slots | One primal V and two dual slots |
| `^i`, `_j` | Upper and lower basis indices | `A[^i,_j]` |
| `->` after indexed factors | Specify output order | `T[_i,_j] -> _j,_i` |
| `<X>` | Generic space parameter or specialization | `identityMap<V>(x)` for a user definition |
| `.` | Imported name or declared product field | `metric.flat`, `sample.point` |
| `;` | Separate argument groups in frame and surface formulas | `metric(V; 1,0,0,1)` |
| `*`, `^` in formulas | Multiplication and integer powers | `2*x^2` |
| `+`, `-` following a frame | Orientation | `frame V(x,y) +` |

## Einstein notation

Read the letters as summation and output instructions. The names of spaces establish which pairings are legal. Suppose x belongs to V, y to W, f to W*, g to V*, A maps V to W, B maps U to V, and T maps V to V.

| Indexed expression | Call | Result |
| --- | --- | --- |
| `A[^i,_j] x[^j]` | `apply(A,x)` | W |
| `A[^i,_j] B[^j,_k]` | `compose(A,B)` | U → W |
| `f[_i] y[^i]` | `pair(f,y)` | Int |
| `f[_i] A[^i,_j]` | `pull(f,A)` | V* |
| `y[^i] g[_j]` | `outer(y,g)` | V → W |
| `T[^i,_i]` | `trace(T)` | Int |

These short forms use one trace or two factors in the indicated order. General wiring uses an explicit output. Each repeated letter occurs twice with opposite variance on one space. Every free letter occurs once in the output, with unchanged variance. Short forms use single ASCII letters. With an explicit output the index may be a name of up to 16 characters, starting with an ASCII letter and continuing with letters, digits or underscores.

```text
space V = 2
T : [V* V*] = tensor(1,2,3,4)
S = T[_i,_j] -> _j,_i
expected : [V* V*] = tensor(1,3,2,4)
assert S = expected
assert exists _i,_j : T[_i,_j] = S[_i,_j]
```

The final claim holds along the diagonal even though T and S are different. Replacing exists with forall makes that distinction visible. See [Ricci contraction](https://github.com/nemonesciat/TensorScript/blob/main/examples/ricci.tsr) for a four-slot input and [the exact reference](Exact.md#wire) for the implementation.

## Choosing the right evaluator

The same mathematical word can refer to several operations. A variable called g in a chart does not automatically configure a metric. In a frame, pass a declared metric to scalarfield or vectorfield.

| Task | Exact definitions | Polynomial chart | Real frame |
| --- | --- | --- | --- |
| Lower a vector | [metric.flat](Library-metric-flat.md) | [flat](Charts.md#flat) | [lower](Frames.md#lower) |
| Differentiate a one-form | [forms.exterior](Library-forms-exterior.md) uses supplied partials | [d](Charts.md#d) differentiates polynomials | Only scalar d |
| Jacobian | Supply a matrix | [Vector-field derivative](Charts.md#jacobian) | [Coordinate transition](Frames.md#jacobian) |
| Pull back | [pull](Exact.md#pull) transports a functional | The Stokes calculation restricts forms to its graph | [pullback](Frames.md#pullback) changes metric coordinates |
| Hodge dual | [forms.hodge](Library-forms-hodge.md) | [star](Charts.md#star) | No general metric star |

## Common diagnostics

- **Unknown space.** Put declarations first. A lower slot V* still needs the primal declaration V.
- **Wrong size.** Check the product of the slot dimensions. For a map the row count is the output dimension.
- **Unexpected polynomial token.** Spell multiplication explicitly. Use a frame if a coordinate formula needs sin, cos or exp.
- **Singular metric or chart Jacobian.** Move to a regular point. Polar coordinates at the origin illustrate a chart failure even on a flat plane.
- **Open symbolic goal.** Inspect the residual with [derive](Commands.md#derive). Commutation of arbitrary symbols is not one of the rules.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
