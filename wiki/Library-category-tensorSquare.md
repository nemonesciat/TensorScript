# category.tensorSquare · Tensor square functor

F(f) = f ⊗ f

## Assumptions

Integer linear maps between two based modules. Compare the tensor square of a composite with the composite of the tensor squares.

## Definition

The following expansion uses V and, where needed, W as space names. Choose the corresponding declarations in your program.

```text
def tensorSquare(f : V -> W) : [W W V* V*]
  return f[^i,_k] f[^j,_l] -> ^i,^j,_k,_l
end
```

## Runnable example

```text
space V = 2
space W = 3
import category.tensorSquare(V,W)
import category.tensorSquare(W,V) as reverse
import category.tensorSquare(V,V) as endo
f : V -> W = matrix(1,0,0,1,1,1)
g : W -> V = matrix(1,0,1,0,1,0)
gf = compose(g,f)
left = endo(gf)
A = tensorSquare(f)
B = reverse(g)
right = B[^i,^j,_a,_b] A[^a,^b,_k,_l] -> ^i,^j,_k,_l
assert left = right
```

## Computed result

Top-level values in row-major order

```text
f = [1, 0, 0, 1, 1, 1]
g = [1, 0, 1, 0, 1, 0]
gf = [2, 1, 0, 1]
left = [4, 2, 2, 1, 0, 2, 0, 1, 0, 0, 2, 1, 0, 0, 0, 1]
A = [1, 0, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 1, 1, 1]
B = [1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0]
right = [4, 2, 2, 1, 0, 2, 0, 1, 0, 0, 2, 1, 0, 0, 0, 1]
```

One example check passed. This evaluates the displayed inputs only.

[Library index](Library.md) · [Offline definition](https://github.com/nemonesciat/TensorScript/blob/main/src/language/domains.ts) · [Import rules](Definitions.md#import)

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.49.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
