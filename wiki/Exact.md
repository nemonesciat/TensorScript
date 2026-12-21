# Exact tensor algebra

A declared space is a finite free module over the selected domain with a chosen ordered basis. A name carries type information even when two modules have equal rank. Components are stored in row-major order with the final index changing fastest.

## In this chapter

[space](#space) · [domain](#domain) · [fromInt](#fromint) · [rank](#rank) · [nullity](#nullity) · [leftInverse](#leftinverse) · [invertible](#invertible) · [det](#det) · [minor](#minor) · [adjugate](#adjugate) · [inverse](#inverse) · [solve](#solve) · [rebase](#rebase) · [flat](#flat) · [sharp](#sharp) · [adjoint](#adjoint) · [nonzero](#nonzero) · [Rat](#rat) · [div](#div) · [Int](#int) · [scalar](#scalar) · [vector](#vector) · [covector](#covector) · [map](#map) · [matrix](#matrix) · [tensor](#tensor) · [identity](#identity) · [dim](#dim) · [add](#add) · [sub](#sub) · [mul](#mul) · [apply](#apply) · [compose](#compose) · [pair](#pair) · [pull](#pull) · [outer](#outer) · [trace](#trace) · [asRow](#asrow) · [asColumn](#ascolumn) · [ord](#ord) · [primePart](#primepart) · [wire](#wire) · [copy](#copy)

## space

`space V = 2`

Declare one of up to 12 modules of rank 1 through 8. The rank fixes the number of coordinates of each V slot. Without spaces the original language only supports triples, 3 × 3 matrices, apply, compose, add and sub.

## domain

`domain Rat`

Declare the domain before spaces or calculations. The default is Int. See [Exact scalar domains](Scalar-Domains.md).

## fromInt

`x : V = fromInt(1,2)`

Embed integer entries in a Rat program at a typed top-level input. See [Scalar extension](Scalar-Extension.md).

## rank

`prove rank(A) + nullity(A) = dim(V)`

In an unsized law, rank is the dimension of the image. See [Rank–nullity](Rank-Nullity.md).

## nullity

`nullity(A)`

Dimension of the kernel in a rank–nullity law. Use the linear command to compute it for a rational matrix.

## leftInverse

`assume leftInverse(L,P)`

In an unsized map law, permit cancellation of L after P. The reverse direction needs its own premise. See [Linear certificates](Linear-Certificates.md).

## invertible

`assume invertible(A)`

Require a nonzero coordinate determinant over Rat. See [Linear algebra](Linear-Algebra.md).

## det

`d = det(A)`

Compute a square coordinate determinant over Int or Rat.

## minor

`m = minor(A,1 3,1 2)`

Select distinct one-based rows and columns in the given order and compute their determinant.

## adjugate

`B = adjugate(A)`

Transpose signed cofactors of a square tensor. This remains defined at singular inputs.

## inverse

`B = inverse(A)`

Invert a square tensor over Rat by guarded division. Reverse and dualize the two slots.

## solve

`x = solve(A,b)`

Solve Ax = b for an invertible square map over Rat. Use the linear command for general systems.

## rebase

`B = rebase(A,P,Q)`

Change coordinates on all corresponding slots. Basis columns give the new frame in old coordinates. See [Linear algebra](Linear-Algebra.md).

## flat

`f = flat(g,x)`

Lower a vector by contracting the second slot of a covariant bilinear form.

## sharp

`x = sharp(g,f)`

Raise a covector using the guarded inverse bilinear form over Rat.

## adjoint

`D = adjoint(A,g,h)`

Use nondegenerate source and target forms to solve gD = Aᵀh over Rat.

## nonzero

`assume nonzero(d)`

Require a named rational scalar to be nonzero before division. See [Assumptions](Scalar-Extension.md).

## Rat

`q : Rat = scalar(2/3)`

Exact rationals with reduced numerator and positive denominator in domain Rat.

## div

`div(a,b)`

Divide rational scalars. A zero divisor is an error. See [Exact scalar domains](Scalar-Domains.md) for symbolic restrictions.

## Int

`n : Int = scalar(3)`

The coefficient ring ℤ. A scalar has no slots. Storage limits still apply to intermediate integers.

## scalar

`scalar(-7)`

Construct a scalar. In domain Rat, signed fractions are accepted. Each part allows up to 12 digits.

## vector

`x : V = vector(2,1)`

A vector is a column in V with one upper slot. Supply one scalar per basis vector.

## covector

`f : V* = covector(3,-2)`

A linear functional on V has one lower slot. Evaluation on (2,1) gives 4. A metric is unnecessary for evaluation.

## map

`A : V -> W`

A linear map has an upper W slot and a lower V slot. An endomorphism has the same space at both ends.

## matrix

`A : V -> W = matrix(1,2,0,1,-1,3)`

Construct a map by rows. For ranks 2 and 3, the result has 3 rows and 2 columns. Its second column is (2,1,3).

## tensor

`g : [V* V*] = tensor(1,0,0,1)`

An ordered list of primal and dual slots determines the shape. A two-covariant array takes two vector inputs. The dense representation permits at most 16,384 components per node.

## identity

`I = identity(V)`

Generate the endomorphism sending every basis vector to itself. In symbolic composition its word is empty.

## dim

`n = dim(V)`

Generate the rank as an integer scalar. Generic definitions can use this without fixing the rank in a literal.

## add

`add(A,B)`

Add matching tensors component by component. A change of space, variance or slot order requires an explicit operation.

## sub

`sub(A,B)`

Compute the signed componentwise difference. The zero residual tests equality for these supplied arrays.

## mul

`mul(m,n)`

Multiply two scalars. No broadcasting over vectors or matrices is implied.

## apply

`apply(A,x)`

For A from V to W and x in V, sum each row against x. The example below sends (2,1) to (4,1,1).

## compose

`compose(A,B)`

Apply B first and then A. The intermediate module must match by name. Entries are row-column dot products.

## pair

`pair(f,x)`

Evaluate the covector f on the vector x in the same space. The result is a scalar.

## pull

`pull(f,A)`

For f in W* and A from V to W, return f ∘ A in V*. Pairing with x gives the same scalar as pairing f with Ax.

## outer

`outer(y,f)`

The rank-at-most-one map x ↦ y f(x). Its upper slot comes from y and its lower slot from f.

## trace

`trace(A)`

Contract an endomorphism by summing diagonal entries. Equal row and column counts alone do not identify the two spaces.

## asRow

`asRow(x)`

Copy column coordinates into a functional in the chosen dual basis. This basis-dependent identification does not incorporate an arbitrary metric.

## asColumn

`asColumn(f)`

Reverse asRow using the chosen bases. In a general metric use an explicit inverse metric instead.

## ord

`ord(x,p)`

The exponent of p in the absolute value of a nonzero integer x. Both inputs are scalars. Supported primes are 2, 3, 5 and 7. For x = −12 and p = 2 the result is 2.

## primePart

`primePart(x,p)`

Return p raised to ord(x,p). With −12 and 2 the result is 4. Zero is outside this finite valuation model.

## wire

`Ric = R[^i,_j,_i,_l] -> _j,_l`

Internal name for a general indexed contraction or permutation. Use signed indices in source. Pair one upper and one lower occurrence in the same module. List each free index once in output order, or write the domain name for a scalar. The shorter A[^i,_j] x[^j] lowers to apply.

## copy

`return x`

An internal graph node can forward the value and type of a returned reference or product field. The compiler creates it. Use a return or field projection in source.

## Worked program

[pullback.tsr](https://github.com/nemonesciat/TensorScript/blob/main/examples/pullback.tsr) · [Implementation](https://github.com/nemonesciat/TensorScript/blob/main/src/language/types.ts)

```text
# The same scalar, computed along two routes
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

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
