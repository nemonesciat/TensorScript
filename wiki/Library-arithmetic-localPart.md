# arithmetic.localPart · Local factors and global size

p raised to the power vₚ(x)

## Assumptions

Positive prime-power part for primes 2, 3, 5, 7. Reconstruction is exact for positive integers supported on the chosen primes. Try 84 and inspect the missing factor.

## Definition

The following expansion uses V and, where needed, W as space names. Choose the corresponding declarations in your program.

```text
def localPart(x : Int, p : Int) : Int
  return primePart(x,p)
end
```

## Runnable example

```text
space V = 2
import arithmetic.localPart(V)
x = scalar(60)
p = scalar(2)
q = scalar(3)
r = scalar(5)
a = localPart(x,p)
b = localPart(x,q)
c = localPart(x,r)
ab = mul(a,b)
rebuilt = mul(ab,c)
assert rebuilt = x
```

## Computed result

Top-level values in row-major order

```text
x = [60]
p = [2]
q = [3]
r = [5]
a = [4]
b = [3]
c = [5]
ab = [12]
rebuilt = [60]
```

One example check passed. This evaluates the displayed inputs only.

[Library index](Library.md) · [Offline definition](https://github.com/nemonesciat/TensorScript/blob/main/src/language/domains.ts) · [Import rules](Definitions.md#import)

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.33.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
