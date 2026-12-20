# representation.action · Tensor-square action

ρ(A) = A ⊗ A

## Assumptions

Each group element acts by a supplied integer representation matrix. The example checks the relation s² = 1 for the cyclic group of order two.

## Definition

The following expansion uses V and, where needed, W as space names. Choose the corresponding declarations in your program.

```text
def action(A : V -> V) : [V V V* V*]
  return A[^i,_k] A[^j,_l] -> ^i,^j,_k,_l
end
```

## Runnable example

```text
space V = 2
import representation.action(V)
s : V -> V = matrix(0,1,1,0)
I : V -> V = matrix(1,0,0,1)
S = action(s)
unit = action(I)
square = S[^i,^j,_a,_b] S[^a,^b,_k,_l] -> ^i,^j,_k,_l
assert square = unit
```

## Computed result

Top-level values in row-major order

```text
s = [0, 1, 1, 0]
I = [1, 0, 0, 1]
S = [0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0]
unit = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
square = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
```

One example check passed. This evaluates the displayed inputs only.

[Library index](Library.md) · [Offline definition](https://github.com/nemonesciat/TensorScript/blob/main/src/language/domains.ts) · [Import rules](Definitions.md#import)

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.28.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
