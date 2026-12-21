# Definitions and reasoning

Definitions expand into a directed acyclic graph. Distinguish a calculation on concrete values, a finite coordinate check, and an identity of formal maps. A proof in one mode does not automatically extend to another.

## In this chapter

[import](#import) · [def](#def) · [return](#return) · [end](#end) · [structure](#structure) · [generic](#generic) · [assert](#assert) · [forall](#forall) · [exists](#exists) · [connection](#connection) · [curvature](#curvature) · [covariant](#covariant) · [exterior](#exterior) · [torsionFree](#torsionfree) · [commuting](#commuting) · [cyclic](#cyclic) · [assume](#assume) · [symbol](#symbol) · [End](#end-type) · [expand](#expand) · [simplify](#simplify) · [prove](#prove) · [zero](#zero)

## import

`import algebra.commutator(V) as bracket`

Bind a closed offline library definition to named spaces. The alias is optional. The graph records the library identifier and body step. See the library index for every available definition.

## def

`def act<X>(A : X -> X, x : X) : X`

Begin a reusable function. Type each argument and result. Generic parameters range over named spaces. A function can call earlier definitions. Recursion and capture of later values are excluded.

## return

`return apply(A,x)`

Provide the final typed result. Nested calls are evaluated left to right before the parent. A direct literal passed to a user function can inherit the parameter type.

## end

`end`

Close a function after its return. Named programs allow up to 16 functions, 8 parameters per function and 8 call frames. The expanded graph has a 40-node budget.

## structure

`structure Probe<X>(point : X, form : X*)`

Bundle named fields in declaration order. Construct Probe(x,f) and read sample.form. Pass fields individually to functions. Products are local immutable groupings.

## generic

`act<V>(A,x)`

Choose a concrete space for a generic parameter or let typed arguments determine it. Use identity and dim to adapt to the rank. A dimension sweep recompiles each instance.

## assert

`assert left = right`

Compare named values of matching type. In exact mode all coordinates must agree. In symbolic mode this requests an identity. In a chart it checks coefficients.

## forall

`assert forall _i,_j : T[_i,_j] = T[_j,_i]`

Check every assignment of the signed free indices to basis coordinates. This example checks symmetry of the supplied two-covariant tensor.

## exists

`assert exists _i,_j : T[_i,_j] = S[_i,_j]`

Require a matching coordinate assignment. A single diagonal match can suffice even when the full arrays differ.

## connection

`connection A : W over V`

Declare a coordinate connection acting on fibre W along base V. See Connections.

## curvature

`curvature(A,^p,_q,_j,_k)`

Generate the four coordinate terms of the curvature.

## covariant

`covariant(A,_i,T[^a,_b])`

Apply the product rule and the signed correction in each slot.

## exterior

`exterior(A,_i,curvature(A,^p,_q,_j,_k))`

Generate one summand of the cyclic exterior covariant derivative.

## torsionFree

`assume torsionFree(A)`

Require symmetry in the two lower slots of the tangent connection and its partials.

## commuting

`assume commuting(A)`

Permit commuting second partial derivatives of connection coefficients.

## cyclic

`assume cyclic(R,2,3,4)`

In abstract mode, require the sum of three cyclic rotations to vanish. See Bianchi.

## assume

`assume antisymmetric(F,1,2)`

For scalar premises see [nonzero](Scalar-Extension.md). Declare symmetric or antisymmetric swaps before calculations. Slots are numbered from one and must agree in space and variance.

## symbol

`symbol A, B : End(V)`

Declare formal values including Int, V, V*, maps and ordered slot lists. Append from Int in domain Rat for an integer input. See [Scalar extension](Scalar-Extension.md).

## End type

`End(V)`

Shorthand in a symbol declaration for a map from V to itself. For a concrete matrix use V -> V.

## expand

`expand J`

Distribute compositions over sums and differences to get signed words. Factor order is preserved. Composition is associative but generally noncommutative.

## simplify

`simplify J`

Collect equal ordered words with signed integer coefficients. Opposite occurrences cancel. This calculation uses the free associative algebra.

## prove

`prove J = zero`

Normalize the left side minus the right side. An empty residual certifies the equality within the supported rules. A nonempty residual leaves this method inconclusive for extra relations or fixed dimensions.

## zero

`prove J = zero`

Reserved zero target for symbolic identities. The polynomial evaluator also accepts assert f = zero. For concrete exact values construct a matching zero tensor.

## Worked program

[symbolic-jacobi.tsr](https://github.com/nemonesciat/TensorScript/blob/main/examples/symbolic-jacobi.tsr) · [Implementation](https://github.com/nemonesciat/TensorScript/blob/main/src/language/parser.ts)

```text
# No component assignments. Products act from right to left.
space V = 3
def bracket<X>(A : X -> X, B : X -> X) : X -> X
  return sub(compose(A,B),compose(B,A))
end
def Jacobi<X>(A : X -> X, B : X -> X, C : X -> X) : X -> X
  first = bracket(A,bracket(B,C))
  second = bracket(B,bracket(C,A))
  third = bracket(C,bracket(A,B))
  return add(add(first,second),third)
end
symbol A, B, C : End(V)
J = Jacobi(A,B,C)
expand J
simplify J
prove J = zero
```

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
