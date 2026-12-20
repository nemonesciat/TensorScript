# Conditional proof maps

A .bounds file describes an abstract partial order. Each inequality becomes a directed edge. Equality adds both directions. Reachability supplies transitivity proofs. For a missing path, assigning 1 to the vertices reachable from its source and 0 elsewhere gives a two-element countermodel. A countermodel concerns these premises alone.

## In this chapter

[measure](#measure) · [given](#given) · [goal](#goal)

## measure

`measure initial : Price | P(T)`

Declare a named quantity and its comparison unit. The text after the vertical bar is an explanation. Measures are abstract and have no computed tensor value.

## given

`given forward : encoded <= initial | Apply monotonicity`

Assume a weak inequality or equality between measures of the same unit. A label lets you disable the premise from the command line.

## goal

`goal encoded = initial`

Ask whether the final relation follows. Equality requires both directions. Delete one premise to see which implication relies on it.

## Worked program

[replication.bounds](https://github.com/nemonesciat/TensorScript/blob/main/examples/replication.bounds) · [Implementation](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/bounds.ts)

```text
# Integral A and B act on one tensor leg, with BA = I.
# Assume a local functional P monotone under these maps.
measure initial : Price | P(T)
measure encoded : Price | P(AT)
measure restored : Price | P(BAT)
given forward : encoded <= initial | Apply monotonicity to A
given backward : restored <= encoded | Apply monotonicity to B
given inverse : restored = initial | BA = I implies BAT = T
goal encoded = initial
```

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.23.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
