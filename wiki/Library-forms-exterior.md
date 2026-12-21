# forms.exterior · Exterior derivative of a one-form

(dα)ᵢⱼ = ∂ᵢαⱼ − ∂ⱼαᵢ

## Assumptions

Supply two partial derivatives as scalars in a coordinate frame. For α = x dy − y dx, the xy component is 2.

## Definition

The following expansion uses V and, where needed, W as space names. Choose the corresponding declarations in your program.

```text
def exterior(diAj : Int, djAi : Int) : Int
  return sub(diAj,djAi)
end
```

## Runnable example

```text
space V = 2
import forms.exterior(V)
dxAy = scalar(1)
dyAx = scalar(-1)
curl = exterior(dxAy,dyAx)
expected = scalar(2)
assert curl = expected
```

## Computed result

Top-level values in row-major order

```text
dxAy = [1]
dyAx = [-1]
curl = [2]
expected = [2]
```

One example check passed. This evaluates the displayed inputs only.

[Library index](Library.md) · [Offline definition](https://github.com/nemonesciat/TensorScript/blob/main/src/language/catalog.ts) · [Import rules](Definitions.md#import)

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.45.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
