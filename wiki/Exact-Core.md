# TensorScript · Semantics of the exact core

This chapter specifies a fragment of TensorScript in which every expression denotes an integer tensor or a tensor of integer polynomials. It covers named spaces, ordered slots, literal and symbolic inputs, contraction, selected primitive calls and equality. The grammar below defines a canonical spelling of that fragment. The compiler also accepts other forms, including imports, functions and rational arithmetic. See [Notation](Notation.md) for those extensions.

The [reference manual](Reference-Manual.md) develops the corresponding theory of computation, including the expressive power of the ideal core and the cost of evaluation.

## 1. Spaces and types

A space environment D assigns each declared space name V a dimension d(V) and an ordered basis. The interpretation of V is a copy of the free module of rank d(V) over the integers. The interpretation of V* is its dual. Names are significant. Two spaces of rank two can be connected by a map, but equality of ranks alone supplies no such map.

A type is an ordered sequence of slots. Each slot carries a space name and a variance. The following spellings specify the same sequence wherever they coincide.

| Source type | Slots, in order | Components |
| --- | --- | --- |
| `Int` | empty | one integer |
| `V` | upper V | $x^i$ |
| `V*` | lower V | $f_i$ |
| `V -> W` | upper W, lower V | $A^i{}_j$ |
| `[U V* W]` | upper U, lower V, upper W | $T^i{}_j{}^k$ |

For slots with dimensions $d_1,\ldots,d_r$, a component is addressed by a tuple $(i_1,\ldots,i_r)$ with $1\le i_k\le d_k$. Literal order is lexicographic with the final index varying fastest. A matrix of type `V -> W` therefore has d(W) rows and d(V) columns. A tensor of type `[W V]` has the same extents but a different second slot.

## 2. Source grammar

Each declaration, binding or assertion occupies one line. Discard the suffix beginning at `#`, trim whitespace and ignore empty lines. Quotation marks enclose terminals. Braces indicate repetition and square brackets outside quotation marks indicate optional material. Separate adjacent words with whitespace.

```ebnf
program   ::= space { space } binding { binding | assertion }
space     ::= "space" name "=" dimension
binding   ::= "symbol" name ":" type
            | name ":" type "=" literal
            | name [ ":" type ] "=" expression
assertion ::= "assert" name "=" name
type      ::= "Int" | slot | name "->" name | "[" slot { slot } "]"
slot      ::= name [ "*" ]
literal   ::= constructor "(" integer { "," integer } ")"
constructor ::= "scalar" | "vector" | "covector" | "matrix" | "tensor"
expression ::= binary "(" name "," name ")" | "trace" "(" name ")"
             | short | contraction
binary    ::= "add" | "sub" | "mul" | "apply" | "compose"
            | "pair" | "pull" | "outer"
short     ::= factor | factor factor
contraction ::= factor { factor } "->" ( indices | "Int" )
factor    ::= name "[" indices "]"
indices   ::= index { "," index }
index     ::= ( "^" | "_" ) letter
```

A name matches `[A-Za-z][A-Za-z0-9_]{0,31}`. Case matters. A letter is a single ASCII letter. Dimensions range from 1 to 8. Integer literals have an optional sign and 1–12 decimal digits. Use fresh names, reserve `assert` for assertions and `Int` for the scalar type, and avoid `zero` as a binding in symbolic programs. The full parser also accepts unannotated `scalar(...)`.

## 3. Static semantics

Let $\Gamma$ map previously defined names to slot sequences. Write $\Gamma\vdash e:\tau$ when the expression e has type $\tau$ under those declarations. For example, map application has the rule

$$
\frac{\Gamma\vdash A:V\to W \qquad \Gamma\vdash x:V}
     {\Gamma\vdash \operatorname{apply}(A,x):W}.
$$

A binding extends the environment with one fresh name. Its annotation, if present, must match the inferred type. A symbolic input introduces independent scalar indeterminates, one per coordinate. A literal supplies exactly the product of its slot dimensions in components. Match scalar, vector, covector and matrix constructors to the corresponding types above. Use `tensor` for a general ordered array.

| Form | Operand types | Result type | Coordinate rule |
| --- | --- | --- | --- |
| `add(a,b)`, `sub(a,b)` | same type T | T | add or subtract corresponding entries |
| `mul(a,b)` | Int, Int | Int | $ab$ |
| `apply(A,x)` | V → W, V | W | $\sum_j A^i{}_j x^j$ |
| `compose(A,B)` | V → W, U → V | U → W | $\sum_j A^i{}_j B^j{}_k$ |
| `pair(f,x)` | V*, V | Int | $\sum_i f_i x^i$ |
| `pull(f,A)` | W*, V → W | V* | $\sum_i f_i A^i{}_j$ |
| `outer(y,f)` | W, V* | V → W | $y^i f_j$ |
| `trace(A)` | V → V | Int | $\sum_i A^i{}_i$ |

For instance, `pair(f,x)` fails when f belongs to W* and x belongs to V, even if d(W) = d(V). The equality rule likewise requires identical slot sequences before any values are compared. A failed type check leaves no numerical equality to evaluate.

## 4. Index binding and contraction

The short notation covers the six contraction and outer-product forms in the table. A single indexed factor in short notation must be a trace. With two factors use the order given in the table. For general tensors write the output indices explicitly.

1. Match the indices of each factor to its slots from left to right. The sign must agree with the variance.
2. An index appearing twice must occur once upper and once lower in the same space. It is bound. An index appearing once is free. No index can appear more than twice.
3. The output lists every free index exactly once, preserving its sign. Its order defines the result type. Use `Int` when there are no free indices.

For a fixed output coordinate, assign the displayed free indices that coordinate. Sum over every assignment of the bound indices, multiplying the selected component of each factor. With no bound indices there is just one product. Renaming a bound index consistently has no effect.

```text
space V = 2
T : [V V V*] = tensor(1,2,3,4,5,6,7,8)
x : V = vector(1,0)
R = T[^i,^j,_k] x[^k] -> ^j,^i
expected : [V V] = tensor(1,5,3,7)
assert R = expected
```

The binding for R denotes $R^{ji}=\sum_k T^{ij}{}_{k}x^k$. Here x selects the first k-slice. Before reordering, that slice has rows (1, 3) and (5, 7). The output order places j first, so the stored result is (1, 5, 3, 7). Replacing `^j,^i` by `^i,^j` leaves the type unchanged in this example and makes the assertion false. This distinguishes a slot-order error from a type error.

## 5. Evaluation and equality

A value environment assigns each binding a component array. Process definitions in source order. A reference reads the earlier array without modifying it. The dependency graph is therefore acyclic. Named common subexpressions denote the same value at every use.

In a concrete program, evaluate each component over the integers. An assertion succeeds exactly when all corresponding components are equal. The CLI command `run` emits decimal strings and check results. Exit status 0 indicates success, 1 indicates a failed assertion and 2 indicates invalid input.

In the polynomial fragment used here, `algebra` computes the components of the left side minus the right side as polynomials in the symbolic input coordinates. If every coefficient vanishes, the asserted equation holds for every assignment at the declared dimensions. This follows by induction on bindings, since the table and contraction rule use finite sums, differences and products. A change of dimension changes the coordinate set and requires a separate argument.

## 6. The intermediate language

A tensor graph consists of a scalar domain, a space environment, an ordered sequence of nodes and a list of checks. The following abstract syntax describes its computational content. The JSON encoding also carries the source text, locations and derived shape information.

```ebnf
graph   ::= domain spaces node { node } { check }
node    ::= name "=" operation "(" [ input { "," input } ] ")" "at" axes
input   ::= literal-component | reference-to-earlier-node
check   ::= name "=" name
```

Here `at` is a mathematical convention for displaying the axes of a node. It is not a source keyword. Ordered contraction nodes additionally carry a wiring plan. To evaluate a graph, visit nodes in order, look up each referenced input, perform the operation and bind the result. After the required nodes have values, compare the two arrays named by each check. A reference can occur more than once. Its meaning is fixed by its defining node.

Run `node src/cli.mjs ir examples/pullback.tsr` to inspect the graph of the [pullback program](https://github.com/nemonesciat/TensorScript/blob/main/examples/pullback.tsr). Here are its nonliteral bindings, projected onto the fields needed to read the calculation.

| Name | Operation | Inputs | Axes | Shape |
| --- | --- | --- | --- | --- |
| `y` | `apply` | A, x | [W] | [3] |
| `g` | `pull` | f, A | [V*] | [2] |
| `left` | `pair` | f, y | [] | [] |
| `right` | `pair` | g, x | [] | [] |

A scalar has no axes and one component. The check compares left and right. The graph retains two different paths from A to the result. Only the path through g permits a partial result independent of x. That fact is visible in the references before any entries are evaluated.

The `ir` command emits `tensorscript/math-ir/1`. Its reader reconstructs the graph from the embedded source and rejects any disagreement, including changes to the derived fields. This is stricter than comparing mathematical results. A rewritten program can have the same values and a different graph.

## 7. Implementation limits

The named core allows up to 12 spaces, 40 definitions and 20 assertions. The source limit is 2,048 lines and 65,536 UTF-16 code units. A dense node has at most 16,384 components. The general contraction planner limits a product to 16 factors and one million coordinate visits weighted by input slots. Resource exhaustion does not refute an equation.

[Exact operations](Exact.md) · [Execution](Execution.md) · [Rational scalars](Scalar-Domains.md)

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
