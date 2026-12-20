# dual.pullback · Pull back a covector

(A* f)(x) = f(Ax)

## Assumptions

A map V → W sends vectors forward and covectors backward. No metric is required.

## Definition

The following expansion uses V and, where needed, W as space names. Choose the corresponding declarations in your program.

```text
def pullback(A : V -> W, f : W*) : V*
  return f[_i] A[^i,_j]
end
```

## Runnable example

```text
space V = 2
space W = 3
import dual.pullback(V,W)
A : V -> W = matrix(1,2,0,1,-1,3)
f : W* = covector(3,-2,1)
x : V = vector(2,1)
g = pullback(A,f)
left = pair(g,x)
y = apply(A,x)
right = pair(f,y)
assert left = right
```

## Computed result

Top-level values in row-major order

```text
A = [1, 2, 0, 1, -1, 3]
f = [3, -2, 1]
x = [2, 1]
g = [2, 7]
left = [11]
y = [4, 1, 1]
right = [11]
```

One example check passed. This evaluates the displayed inputs only.

[Library index](Library.md) · [Offline definition](https://github.com/nemonesciat/TensorScript/blob/main/src/language/catalog.ts) · [Import rules](Definitions.md#import)

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.39.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
