# geometry.ricci · Ricci contraction

Ricⱼₗ = Σᵢ Rⁱⱼᵢₗ

## Assumptions

One curvature tensor at a point, with the upper index first. The example uses curvature +1 in two orthonormal directions.

## Definition

The following expansion uses V and, where needed, W as space names. Choose the corresponding declarations in your program.

```text
def ricci(R : [V V* V* V*]) : [V* V*]
  return R[^i,_j,_i,_l] -> _j,_l
end
```

## Runnable example

```text
space V = 2
import geometry.ricci(V)
I : V -> V = matrix(1,0,0,1)
g : [V* V*] = tensor(1,0,0,1)
P = I[^i,_k] g[_j,_l] -> ^i,_j,_k,_l
Q = I[^i,_l] g[_j,_k] -> ^i,_j,_k,_l
R = sub(P,Q)
Ric = ricci(R)
assert Ric = g
```

## Computed result

Top-level values in row-major order

```text
I = [1, 0, 0, 1]
g = [1, 0, 0, 1]
P = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
Q = [1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1]
R = [0, 0, 0, 0, 0, 1, -1, 0, 0, -1, 1, 0, 0, 0, 0, 0]
Ric = [1, 0, 0, 1]
```

One example check passed. This evaluates the displayed inputs only.

[Library index](Library.md) · [Offline definition](https://github.com/nemonesciat/TensorScript/blob/main/src/language/domains.ts) · [Import rules](Definitions.md#import)

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.35.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
