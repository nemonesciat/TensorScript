# geometry.pullMetric · Metric in a chart

h = Jᵀ g J

## Assumptions

Supply the Jacobian J at a point and a covariant metric g on the target. A chart transition requires an invertible Jacobian. The example is an immersion of a plane into three-space.

## Definition

The following expansion uses V and, where needed, W as space names. Choose the corresponding declarations in your program.

```text
def pullMetric(J : V -> W, g : [W* W*]) : [V* V*]
  return J[^a,_i] g[_a,_b] J[^b,_j] -> _i,_j
end
```

## Runnable example

```text
space V = 2
space W = 3
import geometry.pullMetric(V,W)
J : V -> W = matrix(1,0,0,1,1,1)
g : [W* W*] = tensor(1,0,0,0,1,0,0,0,1)
h = pullMetric(J,g)
answer : [V* V*] = tensor(2,1,1,2)
assert h = answer
assert forall _i,_j : h[_i,_j] = h[_j,_i]
```

## Computed result

Top-level values in row-major order

```text
J = [1, 0, 0, 1, 1, 1]
g = [1, 0, 0, 0, 1, 0, 0, 0, 1]
h = [2, 1, 1, 2]
answer = [2, 1, 1, 2]
```

2 example checks passed. This evaluates the displayed inputs only.

[Library index](Library.md) · [Offline definition](https://github.com/nemonesciat/TensorScript/blob/main/src/language/domains.ts) · [Import rules](Definitions.md#import)

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.48.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
