# metric.inner · Metric pairing

g(x,y) = xᵀ G y

## Assumptions

Supply a metric table in a fixed basis. The example uses an indefinite metric and a nonzero null vector.

## Definition

The following expansion uses V and, where needed, W as space names. Choose the corresponding declarations in your program.

```text
def inner(G : V -> V, x : V, y : V) : Int
  row = asRow(x)
  column = apply(G,y)
  return pair(row,column)
end
```

## Runnable example

```text
space V = 2
import metric.inner(V)
G : V -> V = matrix(-1,0,0,1)
x : V = vector(3,3)
interval = inner(G,x,x)
zero = scalar(0)
assert interval = zero
```

## Computed result

Top-level values in row-major order

```text
G = [-1, 0, 0, 1]
x = [3, 3]
interval = [0]
zero = [0]
```

One example check passed. This evaluates the displayed inputs only.

[Library index](Library.md) · [Offline definition](https://github.com/nemonesciat/TensorScript/blob/main/src/language/catalog.ts) · [Import rules](Definitions.md#import)

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.21.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
