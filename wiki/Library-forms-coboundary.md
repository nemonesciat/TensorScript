# forms.coboundary · Discrete exterior derivative

dₖ c = Dₖ c

## Assumptions

V and W hold cochains on consecutive degrees. Supply the oriented incidence matrix. The example walks around a triangle and verifies d² on a sample.

## Definition

The following expansion uses V and, where needed, W as space names. Choose the corresponding declarations in your program.

```text
def coboundary(D : V -> W, c : V) : W
  return D[^i,_j] c[^j]
end
```

## Runnable example

```text
space V = 3
space W = 3
space F = 1
import forms.coboundary(V,W)
import forms.coboundary(W,F) as boundary
D : V -> W = matrix(-1,1,0,0,-1,1,1,0,-1)
E : W -> F = matrix(1,1,1)
x : V = vector(2,5,9)
edges = coboundary(D,x)
face = boundary(E,edges)
zero : F = vector(0)
assert face = zero
```

## Computed result

Top-level values in row-major order

```text
D = [-1, 1, 0, 0, -1, 1, 1, 0, -1]
E = [1, 1, 1]
x = [2, 5, 9]
edges = [3, 4, -7]
face = [0]
zero = [0]
```

One example check passed. This evaluates the displayed inputs only.

[Library index](Library.md) · [Offline definition](https://github.com/nemonesciat/TensorScript/blob/main/src/language/catalog.ts) · [Import rules](Definitions.md#import)

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.27.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
