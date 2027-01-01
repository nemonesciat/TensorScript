# TensorScript

TensorScript expresses a tensor calculation as a sequence of typed definitions. It gives names to the spaces in a calculation, records which indices are summed and lets the author state equations that a reader can check.

[Volume II](Reference-Manual-II.md) studies how the answers change when a calculation moves between scalar domains. [Volume I](Reference-Manual.md) follows one program from source notation to a computation graph, proves its three expressions equivalent and counts their arithmetic costs.

[Volume III](Reference-Manual-III.md) derives geometric prices and minimum-cost trace policies.

## The role of a type

Consider a linear map `A : V -> W`. A matrix stores its entries, but its type says something that the dimensions alone cannot tell us. A takes a vector in V and returns a vector in W. A measurement on W has type `W*`. It can measure the result of A, even when it cannot measure the original vector directly.

```text
space V = 2
space W = 2
A : V -> W = matrix(2,1, 0,3)
x : V = vector(1,2)
f : W* = covector(3,1)
y = apply(A,x)
value = pair(f,y)
expected = scalar(18)
assert value = expected
```

The map sends (1, 2) to (4, 6). The measurement gives 3 × 4 + 6 = 18. Replacing `pair(f,y)` with `pair(f,x)` would still supply two numbers to a two-component measurement. TensorScript rejects that expression because x belongs to V.

## From indices to a program

The definition of y can also be written `y = A[^i,_j] x[^j]`. The repeated j tells the evaluator to sum over the input coordinates. The surviving i tells us which output coordinate we are computing.

$$
y^i = \sum_{j=1}^{2} A^i{}_j x^j.
$$

The compiler records a single application with inputs A and x. Both spellings give the same operation. For higher-order tensors, the author can specify the order of the surviving indices. The [exact core](Exact-Core.md) gives the grammar and the rule that determines the type of each output.

## Reading a result

The assertion in this program checks one value. With symbolic input declarations the exact evaluator can instead compare polynomials at fixed dimensions. A theorem about arbitrary dimensions needs a different argument. For that distinction, see [linear certificates](Linear-Certificates.md). A [numerical frame](Frames.md) answers yet another question by sampling a field at a specified point.

## Using this reference

[Notation](Notation.md) explains the symbols. [Execution](Execution.md) follows source text into a graph and shows how to inspect its values. For a named operation, consult the [index](Index.md). The [example atlas](Examples.md) gives a command and expected result for each program.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
