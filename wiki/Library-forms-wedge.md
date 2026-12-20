# forms.wedge · Wedge of two one-forms

(α ∧ β)(x,y) = α(x)β(y) − α(y)β(x)

## Assumptions

Evaluate an alternating two-form on a pair of vectors. No metric is required.

## Definition

The following expansion uses V and, where needed, W as space names. Choose the corresponding declarations in your program.

```text
def wedge(alpha : V*, beta : V*, x : V, y : V) : Int
  ax = pair(alpha,x)
  ay = pair(alpha,y)
  bx = pair(beta,x)
  by = pair(beta,y)
  direct = mul(ax,by)
  crossed = mul(ay,bx)
  return sub(direct,crossed)
end
```

## Runnable example

```text
space V = 2
import forms.wedge(V)
a : V* = covector(1,0)
b : V* = covector(0,1)
x : V = vector(2,1)
y : V = vector(1,3)
area = wedge(a,b,x,y)
expected = scalar(5)
assert area = expected
```

## Computed result

Top-level values in row-major order

```text
a = [1, 0]
b = [0, 1]
x = [2, 1]
y = [1, 3]
area = [5]
expected = [5]
```

One example check passed. This evaluates the displayed inputs only.

[Library index](Library.md) · [Offline definition](https://github.com/nemonesciat/TensorScript/blob/main/src/language/catalog.ts) · [Import rules](Definitions.md#import)

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.25.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
