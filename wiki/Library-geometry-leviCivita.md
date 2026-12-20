# geometry.leviCivita · Levi-Civita volume form

ε(x,y,z) = det[x y z]

## Assumptions

Positive orthonormal coordinates in Euclidean 3-space. Swap x and y to reverse orientation. This is the volume form evaluated on three vectors.

## Definition

The following expansion uses V and, where needed, W as space names. Choose the corresponding declarations in your program.

```text
def leviCivita(x : V, y : V, z : V) : Int
  e1 : V* = covector(1,0,0)
  e2 : V* = covector(0,1,0)
  e3 : V* = covector(0,0,1)
  x1 = pair(e1,x)
  x2 = pair(e2,x)
  x3 = pair(e3,x)
  y1 = pair(e1,y)
  y2 = pair(e2,y)
  y3 = pair(e3,y)
  z1 = pair(e1,z)
  z2 = pair(e2,z)
  z3 = pair(e3,z)
  a = mul(y2,z3)
  b = mul(y3,z2)
  c = mul(y3,z1)
  d = mul(y1,z3)
  e = mul(y1,z2)
  f = mul(y2,z1)
  minor1 = sub(a,b)
  minor2 = sub(c,d)
  minor3 = sub(e,f)
  term1 = mul(x1,minor1)
  term2 = mul(x2,minor2)
  term3 = mul(x3,minor3)
  partial = add(term1,term2)
  return add(partial,term3)
end
```

## Runnable example

```text
space V = 3
import geometry.leviCivita(V)
x : V = vector(2,0,0)
y : V = vector(1,3,0)
z : V = vector(0,1,2)
volume = leviCivita(x,y,z)
expected = scalar(12)
assert volume = expected
```

## Computed result

Top-level values in row-major order

```text
x = [2, 0, 0]
y = [1, 3, 0]
z = [0, 1, 2]
volume = [12]
expected = [12]
```

One example check passed. This evaluates the displayed inputs only.

[Library index](Library.md) · [Offline definition](https://github.com/nemonesciat/TensorScript/blob/main/src/language/catalog.ts) · [Import rules](Definitions.md#import)

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.20.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
