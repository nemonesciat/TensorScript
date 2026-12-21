# logic.swap · Finite witnesses and symmetry

∃ i,j  Tᵢⱼ = Tⱼᵢ

## Assumptions

Check every coordinate in the chosen basis or request one witness. Change exists to forall to expose the asymmetric off-diagonal entries.

## Definition

The following expansion uses V and, where needed, W as space names. Choose the corresponding declarations in your program.

```text
def swap(T : [V* V*]) : [V* V*]
  return T[_i,_j] -> _j,_i
end
```

## Runnable example

```text
space V = 2
import logic.swap(V)
T : [V* V*] = tensor(1,2,3,4)
S = swap(T)
assert exists _i,_j : T[_i,_j] = S[_i,_j]
```

## Computed result

Top-level values in row-major order

```text
T = [1, 2, 3, 4]
S = [1, 3, 2, 4]
```

One example check passed. This evaluates the displayed inputs only.

[Library index](Library.md) · [Offline definition](https://github.com/nemonesciat/TensorScript/blob/main/src/language/domains.ts) · [Import rules](Definitions.md#import)

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.42.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
