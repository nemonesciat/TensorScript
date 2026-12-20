# arithmetic.valuation · Local valuation

vₚ(x) = largest e with pᵉ dividing x

## Assumptions

Input a nonzero integer and one of 2, 3, 5, 7. The example tests additivity on products at p = 2.

## Definition

The following expansion uses V and, where needed, W as space names. Choose the corresponding declarations in your program.

```text
def valuation(x : Int, p : Int) : Int
  return ord(x,p)
end
```

## Runnable example

```text
space V = 2
import arithmetic.valuation(V)
p = scalar(2)
x = scalar(-12)
y = scalar(10)
xy = mul(x,y)
left = valuation(xy,p)
a = valuation(x,p)
b = valuation(y,p)
right = add(a,b)
assert left = right
```

## Computed result

Top-level values in row-major order

```text
p = [2]
x = [-12]
y = [10]
xy = [-120]
left = [3]
a = [2]
b = [1]
right = [3]
```

One example check passed. This evaluates the displayed inputs only.

[Library index](Library.md) · [Offline definition](https://github.com/nemonesciat/TensorScript/blob/main/src/language/domains.ts) · [Import rules](Definitions.md#import)

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.36.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
