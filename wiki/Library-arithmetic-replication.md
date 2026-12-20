# arithmetic.replication · Integral lattice retraction

B A = I

## Assumptions

An integral left inverse on the full source lattice preserves the original vector. Compare the separate monotonicity argument in Proof maps.

## Definition

The following expansion uses V and, where needed, W as space names. Choose the corresponding declarations in your program.

```text
def replication(A : V -> W, B : W -> V) : V -> V
  return compose(B,A)
end
```

## Runnable example

```text
space V = 2
space W = 3
import arithmetic.replication(V,W)
A : V -> W = matrix(1,0,0,1,1,1)
B : W -> V = matrix(1,0,0,0,1,0)
roundtrip = replication(A,B)
I : V -> V = matrix(1,0,0,1)
assert roundtrip = I
```

## Computed result

Top-level values in row-major order

```text
A = [1, 0, 0, 1, 1, 1]
B = [1, 0, 0, 0, 1, 0]
roundtrip = [1, 0, 0, 1]
I = [1, 0, 0, 1]
```

One example check passed. This evaluates the displayed inputs only.

[Library index](Library.md) · [Offline definition](https://github.com/nemonesciat/TensorScript/blob/main/src/language/domains.ts) · [Import rules](Definitions.md#import)

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.22.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
