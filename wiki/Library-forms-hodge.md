# forms.hodge · Hodge star on one-forms

⋆(a dx + b dy) = −b dx + a dy

## Assumptions

Oriented orthonormal Euclidean plane with dx ∧ dy positive. Applying the star twice negates the one-form.

## Definition

The following expansion uses V and, where needed, W as space names. Choose the corresponding declarations in your program.

```text
def hodge(alpha : V*) : V*
  turn : V -> V = matrix(0,1,-1,0)
  return pull(alpha,turn)
end
```

## Runnable example

```text
space V = 2
import forms.hodge(V)
a : V* = covector(2,3)
b = hodge(a)
c = hodge(b)
expected : V* = covector(-2,-3)
assert c = expected
```

## Computed result

Top-level values in row-major order

```text
a = [2, 3]
b = [-3, 2]
c = [-2, -3]
expected = [-2, -3]
```

One example check passed. This evaluates the displayed inputs only.

[Library index](Library.md) · [Offline definition](https://github.com/nemonesciat/TensorScript/blob/main/src/language/catalog.ts) · [Import rules](Definitions.md#import)

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.39.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
