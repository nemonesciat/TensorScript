# gauge.curvature · Gauge curvature

Fᵢⱼ = ∂ᵢAⱼ − ∂ⱼAᵢ + [Aᵢ,Aⱼ]

## Assumptions

Use D = ∂ + A in commuting coordinates. Supply derivative matrices. Even constant noncommuting connections can have nonzero curvature.

## Definition

The following expansion uses V and, where needed, W as space names. Choose the corresponding declarations in your program.

```text
def curvature(Ai : V -> V, Aj : V -> V, diAj : V -> V, djAi : V -> V) : V -> V
  derivative = sub(diAj,djAi)
  forward = compose(Ai,Aj)
  reverse = compose(Aj,Ai)
  bracket = sub(forward,reverse)
  return add(derivative,bracket)
end
```

## Runnable example

```text
space V = 2
import gauge.curvature(V)
A : V -> V = matrix(0,1,0,0)
B : V -> V = matrix(0,0,1,0)
Z : V -> V = matrix(0,0,0,0)
F = curvature(A,B,Z,Z)
expected : V -> V = matrix(1,0,0,-1)
assert F = expected
```

## Computed result

Top-level values in row-major order

```text
A = [0, 1, 0, 0]
B = [0, 0, 1, 0]
Z = [0, 0, 0, 0]
F = [1, 0, 0, -1]
expected = [1, 0, 0, -1]
```

One example check passed. This evaluates the displayed inputs only.

[Library index](Library.md) · [Offline definition](https://github.com/nemonesciat/TensorScript/blob/main/src/language/catalog.ts) · [Import rules](Definitions.md#import)

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.39.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
