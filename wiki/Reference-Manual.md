# TensorScript reference manual

**Volume I · The exact tensor language**

First edition · TensorScript 0.54 development series

Continue with [Volume II · Numerical, arithmetic, geometric and proof extensions](https://github.com/nemonesciat/TensorScript/blob/main/MANUAL-II.md).

A TensorScript program gives two descriptions of a calculation. Its types and expressions describe a mathematical object. Its bindings describe a way to compute that object. These descriptions answer different questions. Two programs can define the same function while using different intermediate tensors, different numbers of operations and different amounts of storage.

This volume specifies the named, fixed-dimensional integer core. It defines a mathematical semantics independent of resource limits and then relates it to the bounded implementation. The rational extension, proof systems and numerical evaluators have separate contracts in [Chapter 9](#9-boundaries-of-the-model). None of the results about polynomial computation below assumes those extensions.

[1. A calculation](#1-a-calculation) · [2. Notation](#2-notation) · [3. Source language](#3-source-language) · [4. Typing](#4-typing) · [5. Denotation](#5-denotation) · [6. Execution](#6-execution) · [7. Expressive power](#7-expressive-power) · [8. Cost](#8-cost) · [9. Boundaries](#9-boundaries-of-the-model)

## 1. A calculation

Let $x$ belong to $U$. A map $A$ sends $U$ to $V$, and a map $B$ sends $V$ to $W$. There are two ordinary ways to compute the result in $W$. First form $Ax$ and apply $B$. Alternatively, compose the maps and apply $BA$ to $x$. An indexed expression describes the same sum without naming either intermediate.

```text
space U = 2
space V = 3
space W = 2
A : U -> V = matrix(1,2, 0,1, -1,3)
B : V -> W = matrix(1,0,1, 0,1,2)
x : U = vector(2,1)
y = apply(A,x)
z = apply(B,y)
C = compose(B,A)
w = apply(C,x)
direct = B[^i,_j] A[^j,_k] x[^k] -> ^i
expected : W = vector(5,3)
assert z = w
assert w = direct
assert direct = expected
```

The first route produces $y=(4,1,1)$ and $z=(5,3)$. The second produces

$$
C=\begin{pmatrix}0&5\\-2&7\end{pmatrix},\qquad w=(5,3).
$$

The third route binds only `i` as an output index. The two repeated indices are summed. The three assertions compare the routes with one another and with an independently supplied result. Each assertion checks a distinct obligation. If we replace the expected value by $(5,4)$, the first two still pass.

With Node.js 24, run these commands at the repository root.

```sh
node src/cli.mjs run examples/manual-composition.tsr
node src/cli.mjs ir examples/manual-composition.tsr
node src/cli.mjs algebra examples/manual-composition-symbolic.tsr
```

The first command returns components and three Boolean values. The second exposes the graph. The third checks two identities with symbolic inputs. [Chapter 7](#7-expressive-power) explains the quantifier implicit in that last statement.

## 2. Notation

### Spaces, slots and coordinates

Let $D$ be a finite assignment of positive dimensions to distinct space names. A name $V$ denotes a free module with a distinguished ordered basis. Write $d_V=D(V)$ and $[d_V]=\{1,\ldots,d_V\}$. Its dual $V^*$ consists of integer-valued linear maps on $V$.

An **axis** in the graph represents a **slot** of the mathematical type. A slot records a space and a variance. We write $V^+$ for an upper slot and $V^-$ for a lower slot. The signs belong to the type. Neither sign is an arithmetic operation.

| Mathematical type | Source | Ordered slots | Typical use |
| --- | --- | --- | --- |
| $\mathbb Z$ | `Int` | $()$ | scalar |
| $V$ | `V` | $(V^+)$ | vector |
| $V^*$ | `V*` | $(V^-)$ | linear measurement |
| $\operatorname{Hom}(U,V)$ | `U -> V` | $(V^+,U^-)$ | linear map |
| $V\otimes V\otimes U^*$ | `[V V U*]` | $(V^+,V^+,U^-)$ | tensor with three slots |

The coordinate set of a slot sequence $\tau=(V_1^{s_1},\ldots,V_r^{s_r})$ is

$$
I_D(\tau)=\prod_{q=1}^r [d_{V_q}].
$$

The empty product contains the single empty tuple. This convention explains why a scalar has no axes and exactly one component. The shape forgets signs and names. It retains only the ordered dimensions.

An array over a coefficient ring $R$ assigns an element of $R$ to each coordinate tuple. We write $\mathcal T_D(\tau;R)=R^{I_D(\tau)}$. The type remains attached to the array. Two arrays with the same shape can belong to different types.

### Three kinds of name

In `y = A[^j,_k] x[^k]`, the name `A` identifies a value, `U` in its declaration identifies a space, and `k` identifies the coordinates to be summed within this expression. Renaming a bound index consistently to a fresh letter leaves the array unchanged. Replacing a space by a different name of equal dimension can invalidate the expression.

In formulas we use one-based coordinates. The runtime numbers array offsets from zero. The conversion is specified in [Chapter 6](#6-execution).

## 3. Source language

The grammar gives a canonical subset that can be read one statement at a time. It describes source accepted by the implementation subject to the static rules below. It omits conveniences such as nested calls and simultaneous declarations. Quoted tokens are literal. Braces mean repetition and square brackets outside quotes mean an optional phrase.

```ebnf
program     ::= space { space } binding { binding | assertion }
space       ::= "space" name "=" dimension
binding     ::= "symbol" name ":" type
              | name ":" type "=" literal
              | name "=" "scalar" "(" integer ")"
              | name [ ":" type ] "=" expression
type        ::= "Int" | slot | name "->" name | "[" slot { slot } "]"
slot        ::= name [ "*" ]
literal     ::= constructor "(" integer { "," integer } ")"
constructor ::= "scalar" | "vector" | "covector" | "matrix" | "tensor"
expression  ::= binary "(" name "," name ")" | "trace" "(" name ")"
              | short | contraction
binary      ::= "add" | "sub" | "mul" | "pair" | "outer"
              | "apply" | "pull" | "compose"
short       ::= factor [ factor ]
contraction ::= operand { operand } "->" ( indices | "Int" )
operand     ::= factor | name "[" "]"
factor      ::= name "[" indices "]"
indices     ::= index { "," index }
index       ::= ( "^" | "_" ) letter
assertion   ::= "assert" name "=" name
```

Use one line per statement. The first `#` starts a comment extending to the end of the line. Blank lines have no effect. Names match `[A-Za-z][A-Za-z0-9_]{0,31}` and case matters. A letter is an ASCII letter. The short notation uses one letter per index. The explicit-output parser also accepts longer index names matching `[A-Za-z][A-Za-z0-9_]{0,15}`.

In the current implementation a dimension is a digit from 1 to 8. An integer literal contains 1–12 decimal digits with an optional leading sign. Use fresh names for spaces and bindings. Reserve `assert` for equality statements, `Int` for the coefficient type and `zero` in symbolic calculations.

The arrow has two uses. In `A : U -> V` it specifies the direction of a map. After indexed factors it lists free indices in result order. An indexed scalar result is written `-> Int`. A scalar input factor in a general contraction has an empty index list, as in `p[]`.

## 4. Typing

The judgment $D;\Gamma\vdash e:\tau$ means that expression $e$ has type $\tau$ under dimension assignment $D$ and value declarations $\Gamma$. Write $\Gamma(x)$ for the previously bound type of $x$. All spaces mentioned in types must occur in $D$.

### Declarations and equality

A reference has type $\Gamma(x)$. A literal supplies exactly $|I_D(\tau)|$ components. The constructors `scalar`, `vector`, `covector` and `matrix` require their corresponding types. The general `tensor` constructor supplies an ordered array.

A declaration `symbol x : T` introduces independent formal components of type T. A definition `x = e` extends $\Gamma$ with the inferred type of e. An annotation adds an obligation that the inferred type equal the declared type. Neither form can overwrite a binding. The right side is checked before the new name becomes available.

$$
\frac{D;\Gamma\vdash a:\tau\qquad D;\Gamma\vdash b:\tau}
     {D;\Gamma\vdash \operatorname{assert}(a=b)\ \mathrm{well\ formed}}
$$

The conclusion licenses a comparison. It says nothing yet about its truth. Equality in this rule compares ordered slot sequences, including the identity of each space.

### Operations

The following table is a family of typing rules. Every occurrence of a given letter for a space in a row must refer to the same declared space. T may be any one type.

| Source | Required inputs | Result | Short index spelling |
| --- | --- | --- | --- |
| `add(a,b)`, `sub(a,b)` | T, T | T | |
| `mul(a,b)` | Int, Int | Int | |
| `apply(A,x)` | U → V, U | V | `A[^j,_k] x[^k]` |
| `compose(B,A)` | V → W, U → V | U → W | `B[^i,_j] A[^j,_k]` |
| `pair(f,y)` | V*, V | Int | `f[_j] y[^j]` |
| `pull(f,A)` | V*, U → V | U* | `f[_j] A[^j,_k]` |
| `outer(y,g)` | V, U* | U → V | `y[^j] g[_k]` |
| `trace(M)` | V → V | Int | `M[^j,_j]` |

Only the displayed patterns, up to consistent index renaming, belong to the short notation. In particular, `compose(B,A)` applies A first. No permutation of factors, implicit metric or implicit conversion between equal-sized spaces is assumed.

### Explicit contractions

For each factor, associate its written indices with its declared slots from left to right. The number of indices and their signs must match. Across the expression each label occurs either once or twice.

* One occurrence is free. It must appear exactly once in the output with its original sign.
* Two occurrences bind a summation index. Their spaces must agree and their signs must be opposite. Neither may appear in the output.

Read the free slots in output order to obtain the result type. For the direct expression in Chapter 1, the labels `j` and `k` pair V with V* and U with U*, respectively. The surviving upper `i` belongs to W. Thus `direct` has type W, just like `z` and `w`.

**Uniqueness of the inferred type.** A reference has one declaration. Each constructor with a declared type has one slot sequence. The table assigns one result to each legal operand tuple, and explicit contraction fixes each output slot by its free occurrence. Induction over definitions gives a unique type for every accepted binding in this fragment.

## 5. Denotation

A value environment $\rho$ assigns to each name $x$ an array in $\mathcal T_D(\Gamma(x);R)$. The expression $\llbracket e\rrbracket_\rho$ denotes the value of e in this environment. For concrete execution $R=\mathbb Z$. For formal evaluation take $R=\mathbb Z[X]$, where $X$ contains one indeterminate for every coordinate of every symbolic input. Reusing a name reuses its indeterminates.

References denote their entries in $\rho$. Literals denote their listed components in lexicographic order with the last axis varying fastest. Addition and subtraction act componentwise. Scalar multiplication in `mul` uses multiplication in $R$.

### The contraction rule

Suppose the factors are $T_1,\ldots,T_p$. Write $F$ for the ordered list of free labels and $K$ for the list of bound labels. An output coordinate $u$ assigns coordinates to $F$. A summation coordinate $v$ assigns coordinates to $K$. Let $\pi_q(u,v)$ read the resulting coordinates in the slot order of factor $q$. A repeated label supplies the same coordinate at each occurrence.

$$
\llbracket e\rrbracket_\rho(u)
=\sum_{v\in I(K)}\ \prod_{q=1}^{p}\rho(T_q)\bigl(\pi_q(u,v)\bigr).
$$

Here $I(K)$ is the Cartesian product of the coordinate ranges of the bound labels. If there are none, its single empty tuple contributes one product. If there are no free labels, the result is a scalar. This one rule interprets every indexed operation in Chapter 4, including trace and outer product.

For the running example,

$$
z^i=\sum_j B^i{}_j\left(\sum_k A^j{}_k x^k\right),
\quad
w^i=\sum_k\left(\sum_j B^i{}_j A^j{}_k\right)x^k.
$$

Distribute the products and interchange the two finite sums. Both expressions become $\sum_{j,k}B^i{}_j A^j{}_k x^k$, the denotation of `direct`. The argument works for every positive choice of the three dimensions. It does not interchange A and B as maps.

### Equality and observation

An assertion compares all corresponding entries. A program with no assertions can compute values without making a claim. To compare two programs, first specify the common typed inputs and the outputs to observe. Equality of the selected output does not imply equality of all intermediate values.

For example, the assertions of Chapter 1 permit a client interested only in z to replace that result by w. A client that also displays y still needs y. Any optimizer that deletes y must first establish that no requested result, check or diagnostic depends on it.

## 6. Execution

### The intermediate representation

The command `ir` emits a mathematical graph in the format `tensorscript/math-ir/1`. Its tensor mode records the source, scalar domain, spaces, nodes and checks. This is distinct from the versioned program objects emitted by `json`. The following table projects the running graph onto the information needed for evaluation.

| Name | Operation | References | Ordered axes | Shape |
| --- | --- | --- | --- | --- |
| A | matrix | literal | V, U* | 3 × 2 |
| B | matrix | literal | W, V* | 2 × 3 |
| x | vector | literal | U | 2 |
| y | apply | A, x | V | 3 |
| z | apply | B, y | W | 2 |
| C | compose | B, A | W, U* | 2 × 2 |
| w | apply | C, x | W | 2 |
| direct | wire | B, A, x | W | 2 |
| expected | vector | literal | W | 2 |

The reader reconstructs the graph from the embedded source and checks agreement with the serialized fields. Altering an axis while leaving the source untouched violates this contract. A different source program can have a different graph and still compute the same output.

### From indices to offsets

For an explicit contraction the compiler lists free labels in output order, then bound labels in first-occurrence order. Each factor receives a list of zero-based positions in that combined list. In Chapter 1 the plan is

```json
{
  "order": ["i", "j", "k"],
  "sizes": [2, 3, 2],
  "free": 1,
  "inputs": [[0, 1], [1, 2], [2]]
}
```

For a factor with dimensions $d_1,\ldots,d_r$ and one-based coordinates $a_1,\ldots,a_r$, its zero-based storage offset is

$$
\operatorname{offset}(a)=\sum_{q=1}^r(a_q-1)\prod_{s=q+1}^r d_s.
$$

For $(i,j,k)=(2,3,1)$ the evaluator reads B at offset 5, A at offset 4 and x at offset 0. Their product is $2(-1)2=-4$. This is one of six contributions to the second output coordinate. The six products, in enumeration order, are $0,0,0,1,-4,6$. They sum to 3.

### Machine state and termination

Write a state as $(P,\rho,Q)$, where P is the remaining sequence of bindings, $\rho$ the store and Q the pending assertions. Given a valuation for all input symbols, each transition removes the first binding and stores its value under the fresh name.

$$
((x=e)::P,\rho,Q)\longrightarrow
(P,\rho[x\mapsto\llbracket e\rrbracket_\rho],Q).
$$

After the last binding, evaluate Q in source order and return the store and the list of Boolean results. For symbolic evaluation the same mathematical rule operates over the polynomial ring. In the implementation, `algebra` handles the symbolic example separately from the concrete runtime.

**Termination.** Every reference points to an earlier binding. Evaluating a binding requires only a finite number of arithmetic operations because every coordinate set is finite. Each transition decreases the number of remaining bindings by one. The checks are finite comparisons. Hence the ideal integer machine terminates.

**Preservation.** Assume the store agrees with the types of all preceding names. A literal supplies exactly the requested coordinates. The arithmetic operations preserve the specified component sets. For contraction, typing supplies a legal coordinate in each factor and exactly one result for each free tuple. Extending the store therefore preserves agreement. Induction establishes this invariant after every binding.

**Agreement of the wire evaluator with the contraction rule.** The last-axis-fastest offset map is a bijection between coordinate tuples and consecutive storage offsets. Repeated quotient and remainder by the dimensions, starting with the last, recover its inverse. For a fixed output offset the evaluator enumerates all offsets on the bound axes exactly once. Projecting through each input list gives precisely $\pi_q(u,v)$. The accumulated sum is therefore the denotation in Chapter 5.

These are mathematical arguments about the specified algorithms. They do not certify the entire compiler or its host runtime. A bounded implementation may reject a program or stop at a resource limit.

## 7. Expressive power

### What can the core compute?

Fix finite named spaces, symbolic inputs and a finite list of designated tensor outputs. Consider the straight-line core of Chapters 3–5 with the implementation caps lifted, including bounds on identifiers and literal widths. Keep finite programs, positive finite dimensions, integer constants and the same typing rules. An assertion observes equality and cannot select a later branch.

**Theorem.** The output functions of this ideal core are exactly the arrays of integer-coefficient polynomials in the input components, at the prescribed output types.

**From programs to polynomials.** Each input component is an indeterminate, and each literal component is constant. Addition, subtraction and multiplication preserve polynomials. The contraction rule uses finite sums of finite products, so each new component is a polynomial in the entries already available. Induction over the graph proves the forward direction.

**From polynomials to programs.** To isolate one input coordinate, contract every upper slot against a basis covector and every lower slot against a basis vector. Only the desired summand survives. For example, this code selects row 2, column 1 of a matrix and squares that entry.

```text
space V = 2
A : V -> V = matrix(1,2, 3,4)
row : V* = covector(0,1)
col : V = vector(1,0)
a = row[_i] A[^i,_j] col[^j] -> Int
square = mul(a,a)
nine = scalar(9)
assert square = nine
```

With these scalar coordinates, integer literals and `add`, `sub` and `mul`, form any finite polynomial. A scalar output is finished at this point. For a nonscalar output, form each coordinate basis tensor by a literal with one unit entry. The remaining step is to put the computed scalar at that coordinate.

### A scalar acting on a tensor

A scalar has no slots. In an explicit contraction the operand `p[]` contributes a factor to every product without introducing a coordinate. Here the output has the same type as the basis vector e.

```text
space V = 2
p = scalar(-3)
e : V = vector(0,1)
v = p[] e[^i] -> ^i
expected : V = vector(0,-3)
assert v = expected
```

Thus a basis tensor multiplied by p puts p at exactly one output coordinate. Summing these scaled basis tensors completes the reverse direction of the theorem. The construction can be very large. It establishes expressibility without promising an efficient program.

### Consequences

**Equivalence is decidable in the ideal core.** Expand the component polynomials of both programs in the same input variables, collect equal monomials and subtract. Zero coefficients everywhere prove equality. Conversely a nonzero integer polynomial cannot vanish on all integer assignments. For one variable it has only finitely many roots. For several variables, view it as a polynomial in the last variable and choose the earlier variables so a nonzero coefficient remains nonzero, using induction. Then choose a last coordinate outside the finite root set.

**There are total functions outside the core.** No integer polynomial returns 0 for even integers and 1 for odd integers. Such a polynomial would have infinitely many even roots, forcing it to vanish identically. The core can check a supplied equality, but it cannot use that Boolean result to implement a data-dependent branch. Its computational model is a finite arithmetic circuit with shared subexpressions.

**The finite implementation has a narrower scope.** The actual parser caps definitions, tensor sizes and literal widths. Polynomial normalization also has work limits. A failure to complete a normalization provides no counterexample. Conversely one unequal output on an admissible assignment refutes a universal equality.

## 8. Cost

The denotation determines a value. It leaves open the cost of obtaining that value. For the estimates in this chapter we count dense scalar arithmetic. We assume no sparsity, common-factor optimization, vector instructions or cache effects. One integer multiplication counts as one operation regardless of operand length. This is an arithmetic cost model, so it cannot predict elapsed time or memory traffic on its own.

### Cost of a contraction

Let $P$ be the number of free coordinate tuples, $S$ the number of bound coordinate tuples, and $p$ the number of factors. A direct summation that seeds each product and sum from its first term uses

$$
M=P \cdot S \cdot (p-1),\qquad A=P(S-1)
$$

multiplications and additions. There are $P$ outputs, each a sum of $S$ products of $p$ scalar entries. With no bound indices, $S=1$ and the addition count is zero.

The implementation of a general wire uses 1 and 0 as the seeds instead. Its inner loops call the multiplication helper $PSp$ times and the addition helper $PS$ times. The specialized matrix routine starts each sum at zero and multiplies each pair once. Counts for an abstract algorithm and counts of runtime helper calls therefore differ even on a single machine.

### Reassociation and reuse

Put $a=d_U$, $b=d_V$, $c=d_W$. The table charges just one way of obtaining the final vector. Running Chapter 1 as written evaluates all three routes to compare them.

| Route | Scalar multiplications | Chapter 1 | Named intermediate |
| --- | --- | --- | --- |
| Apply A, then B | $ab+bc$ | 12 | b components |
| Form BA, then apply it | $abc+ac$ | 16 | ac components |
| Direct sum of triple products | $2abc$ | 24 | no additional named tensor |

Suppose the maps stay fixed for $t$ vectors. A client can retain BA across applications. The first route costs $t(ab+bc)$ multiplications. Precomposing costs $abc+tac$. It pays for itself in multiplication count exactly when

$$
t(ab+bc-ac)>abc.
$$

For the example this becomes $8t>12$. One vector favors the first route. Two favor precomposition, with 20 multiplications against 24. If $ab+bc\le ac$, no positive number of uses can make up the initial cost in this model. Reuse requires the client to retain the result and invalidate it when either input map changes.

### Space and symbolic growth

The concrete evaluator retains the named arrays for inspection. At the end of a run the number of stored scalar components in these arrays is the sum of the node sizes. In Chapter 1 this is $6+6+2+3+2+4+2+2+2=29$. This excludes input text, temporary arithmetic, graph metadata and the strings used for output. A different execution policy could discard a value after its last use if the observation contract allowed it.

A small graph can denote a large polynomial. Begin with $p_0=x+y$ and let $p_{k+1}=p_kp_k$. After k squarings the degree is $2^k$ and the expanded polynomial contains $2^k+1$ distinct monomials. The graph adds only one multiplication node per squaring. Even when exact evaluation is inexpensive for particular input values, full expansion can exhaust the symbolic budget.

## 9. Boundaries of the model

### Implementation limits

These are limits of this development series. They do not enter the ideal semantics in Chapters 5–7.

| Quantity | Bound |
| --- | --- |
| Named spaces and dimension | 12 spaces, 1–8 coordinates each |
| Named source | 2,048 lines and 65,536 UTF-16 code units |
| Definitions and assertions in the core | 40 and 20 |
| Components of a dense node | 16,384 |
| Factors of a general contraction | 16 |
| Work score of a general contraction | 1,000,000 |
| Digits of a stored integer component | 256 |

For the general wire the work score is $PS\max(1,L)$, where $L$ is the total number of slots across all factor occurrences. This limits coordinate visits weighted by the number of slot references. It is distinct from the arithmetic cost of Chapter 8. The wire in Chapter 1 has score $2\cdot6\cdot5=60$.

### Exact rationals

A first line `domain Rat` selects rational arithmetic. Scalar annotations and scalar contraction outputs then use `Rat`. Fractions denote exact numbers.

```text
domain Rat
space V = 2
x : V = vector(1/3,1/2)
f : V* = covector(3,4)
y = pair(f,x)
z = scalar(3)
assert y = z
```

The value is $3(1/3)+4(1/2)=3$. Division introduces a domain condition. The equation $x/x=1$ requires a nonzero denominator. A symbolic argument that cancels x must preserve that premise. See [scalar extension and assumptions](https://github.com/nemonesciat/TensorScript/wiki/Scalar-Extension).

### Reading evidence

| Result | Scope of the conclusion |
| --- | --- |
| Successful type check | Each expression has a legal interpretation under the declarations. |
| True concrete assertion | All compared components agree for the supplied values. |
| Zero polynomial residual | All assignments in the stated polynomial domain agree at these dimensions. |
| One unequal admissible assignment | A counterexample to the proposed universal equality. |
| Accepted conditional derivation | The conclusion follows within its rules and declared premises. |
| Successful numerical sample | A value at the sampled point, subject to the numerical method. |

Map laws can reason without choosing concrete dimensions. Proofs relative to named premises require an account of those premises. The [linear certificate reference](https://github.com/nemonesciat/TensorScript/wiki/Linear-Certificates) and [theory reference](https://github.com/nemonesciat/TensorScript/wiki/Axioms) describe those systems. An exported Lean statement still requires checking in Lean and comparison with the intended mathematical statement.

In the concrete fragment `run` returns exit status 0 when all checks pass, 1 on a false assertion and 2 on invalid input. A program with no checks can return 0. A resource error leaves a mathematical claim unresolved.

## Implementation concordance

| Definition in this volume | Implementation |
| --- | --- |
| Declaration environments and type checking | [Parser](https://github.com/nemonesciat/TensorScript/blob/main/src/language/parser.ts) and [types](https://github.com/nemonesciat/TensorScript/blob/main/src/language/types.ts) |
| Short notation and explicit contraction | [Indices](https://github.com/nemonesciat/TensorScript/blob/main/src/language/indices.ts) and [wiring](https://github.com/nemonesciat/TensorScript/blob/main/src/language/wire.ts) |
| Concrete evaluation and scalar arithmetic | [Runtime](https://github.com/nemonesciat/TensorScript/blob/main/src/language/runtime.ts) and [scalars](https://github.com/nemonesciat/TensorScript/blob/main/src/language/scalars.ts) |
| Polynomial comparison | [Component algebra](https://github.com/nemonesciat/TensorScript/blob/main/src/algebra.ts) |
| Graph serialization and replay | [Mathematical IR](https://github.com/nemonesciat/TensorScript/blob/main/src/ir.ts) |
| Executable examples and counterexamples | [Manual tests](https://github.com/nemonesciat/TensorScript/blob/main/tests/manual.test.mjs) |

The [language reference](https://github.com/nemonesciat/TensorScript/blob/main/LANGUAGE.md) covers further source forms. The [command index](https://github.com/nemonesciat/TensorScript/wiki/Commands) identifies the evaluator for each family.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
