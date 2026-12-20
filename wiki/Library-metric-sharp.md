# metric.sharp · Raise an index

α♯ⁱ = Gⁱʲ αⱼ

## Assumptions

Supply the inverse metric H explicitly. Here the Lorentzian metric is its own inverse. General inverses can require fractions outside the integer language.

## Definition

The following expansion uses V and, where needed, W as space names. Choose the corresponding declarations in your program.

```text
def sharp(H : V -> V, alpha : V*) : V
  components = asColumn(alpha)
  return apply(H,components)
end
```

## Runnable example

```text
space V = 2
import metric.sharp(V)
import metric.flat(V)
G : V -> V = matrix(-1,0,0,1)
x : V = vector(5,3)
dual = flat(G,x)
back = sharp(G,dual)
assert back = x
```

## Computed result

Top-level values in row-major order

```text
G = [-1, 0, 0, 1]
x = [5, 3]
dual = [-5, 3]
back = [5, 3]
```

One example check passed. This evaluates the displayed inputs only.

[Library index](Library.md) · [Offline definition](https://github.com/nemonesciat/TensorScript/blob/main/src/language/catalog.ts) · [Import rules](Definitions.md#import)

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.37.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
