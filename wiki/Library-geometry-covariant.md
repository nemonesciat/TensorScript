# geometry.covariant · Covariant derivative

∇ᵢ v = ∂ᵢ v + Γᵢ v

## Assumptions

Supply the ordinary derivative and one connection matrix in the same frame. Try cancellation for a parallel vector.

## Definition

The following expansion uses V and, where needed, W as space names. Choose the corresponding declarations in your program.

```text
def covariant(Gamma : V -> V, v : V, dv : V) : V
  correction = apply(Gamma,v)
  return add(dv,correction)
end
```

## Runnable example

```text
space V = 2
import geometry.covariant(V)
Gamma : V -> V = matrix(0,-1,1,0)
v : V = vector(2,3)
dv : V = vector(3,-2)
change = covariant(Gamma,v,dv)
zero : V = vector(0,0)
assert change = zero
```

## Computed result

Top-level values in row-major order

```text
Gamma = [0, -1, 1, 0]
v = [2, 3]
dv = [3, -2]
change = [0, 0]
zero = [0, 0]
```

One example check passed. This evaluates the displayed inputs only.

[Library index](Library.md) · [Offline definition](https://github.com/nemonesciat/TensorScript/blob/main/src/language/catalog.ts) · [Import rules](Definitions.md#import)

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.21.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
