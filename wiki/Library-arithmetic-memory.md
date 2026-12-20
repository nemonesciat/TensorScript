# arithmetic.memory · Arithmetic memory · pairing difference

AC + BD − AD − BC = (A − B)(C − D)

## Assumptions

ATG-inspired matrix model comparing aligned and crossed pairings. Composition order matters. This verifies the selected example.

## Definition

The following expansion uses V and, where needed, W as space names. Choose the corresponding declarations in your program.

```text
def memory(A : V -> V, B : V -> V, C : V -> V, D : V -> V) : V -> V
  AC = compose(A,C)
  BD = compose(B,D)
  AD = compose(A,D)
  BC = compose(B,C)
  aligned = add(AC,BD)
  crossed = add(AD,BC)
  return sub(aligned,crossed)
end
```

## Runnable example

```text
space V = 2
import arithmetic.memory(V)
A : V -> V = matrix(1,1,0,1)
B : V -> V = matrix(0,-1,1,0)
C : V -> V = matrix(1,0,0,2)
D : V -> V = matrix(0,1,1,0)
gap = memory(A,B,C,D)
first = sub(A,B)
second = sub(C,D)
factored = compose(first,second)
assert gap = factored
```

## Computed result

Top-level values in row-major order

```text
A = [1, 1, 0, 1]
B = [0, -1, 1, 0]
C = [1, 0, 0, 2]
D = [0, 1, 1, 0]
gap = [-1, 3, -2, 3]
first = [1, 2, -1, 1]
second = [1, -1, -1, 2]
factored = [-1, 3, -2, 3]
```

One example check passed. This evaluates the displayed inputs only.

[Library index](Library.md) · [Offline definition](https://github.com/nemonesciat/TensorScript/blob/main/src/language/catalog.ts) · [Import rules](Definitions.md#import)

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.29.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
