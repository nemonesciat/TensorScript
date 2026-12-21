# geometry.christoffel · Christoffel contribution

(Γᵢ v)ᵏ = Γᵏᵢⱼ vʲ

## Assumptions

Supply one fixed-direction slice of the connection coefficients in a coordinate frame. Christoffel symbols depend on the frame. This term alone omits the ordinary derivative.

## Definition

The following expansion uses V and, where needed, W as space names. Choose the corresponding declarations in your program.

```text
def christoffel(Gamma : V -> V, v : V) : V
  return Gamma[^k,_j] v[^j]
end
```

## Runnable example

```text
space V = 2
import geometry.christoffel(V)
Gamma : V -> V = matrix(0,-1,1,0)
v : V = vector(2,3)
term = christoffel(Gamma,v)
expected : V = vector(-3,2)
assert term = expected
```

## Computed result

Top-level values in row-major order

```text
Gamma = [0, -1, 1, 0]
v = [2, 3]
term = [-3, 2]
expected = [-3, 2]
```

One example check passed. This evaluates the displayed inputs only.

[Library index](Library.md) · [Offline definition](https://github.com/nemonesciat/TensorScript/blob/main/src/language/catalog.ts) · [Import rules](Definitions.md#import)

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.45.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
