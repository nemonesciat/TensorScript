# A vector goes forward and a covector comes back

Open [pullback.tsr](../examples/pullback.tsr) or choose **Pullback** in the TensorScript lab.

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

## Read the types first

V and W are names for free integer modules with chosen bases. V has two coordinates and W has three. A map from V to W has **two columns and three rows**. An element of W* is a covector. It takes a vector in W and returns an integer. There is no implicit metric.

| Expression | Type | Components |
| --- | --- | --- |
| x | V | (2, 1) |
| A x | W | (4, 1, 1) |
| f | W* | (3, −2, 1) |
| f A | V* | (2, 7) |

## Follow the two routes

First multiply the vector by A. Applying f gives 3·4 − 2·1 + 1·1 = 11. Now evaluate f on the two columns of A instead. The resulting covector g acts on x to give 2·2 + 7·1 = 11.

The equality f(Ax) = (A* f)(x) expresses the definition of the dual map. For a component proof, expand both products and interchange the two finite sums. The [Lean file](../lean/pullback.lean) contains this general finite-sum argument as well as the concrete equality.

## Make a mistake on purpose

Declare `space U = 2` with the other spaces. Change `x : V` to `x : U` and run again. Both vectors have two coordinates. The map still requires a V input. To use a U input, supply a map from U to V and apply it first.

Try changing the upper j on x to a lower j instead. The checker now reports a variance error. The vector's slot is upper even when its coordinates happen to match a particular row.

## Inspect a contraction

Run `node src/cli.mjs debug examples/pullback.tsr right` to follow the second route. The editor also expands the component products. For a second example compare tr(AB) and tr(BA) for rectangular maps in [trace.tsr](../examples/trace.tsr). The maps live on different spaces. Their traces are both integers.
