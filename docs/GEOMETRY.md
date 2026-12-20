# Numerical geometry

Run `npm run tsr -- geometry examples/typed-slots.tsr`. The CLI returns a numerical graph with named inputs, source lines, frames, ordered slots, unit labels and row-major values. This dialect has its own command. Integer checks, polynomial identities and Lean exports retain their previous semantics.

```text
frame V(x,y) +
g = metric(V; 2,1,1,3)
A = tensor(V* V*; Pa; 4,1,1,2)
M = raise(A,g,1)
back = lower(M,g,1)
residual = sub(back,A)
trace = contract(M,1,2)
```

A frame declares 2–4 ordered coordinate names and an orientation (+ or −). A V slot is upper and V* is lower. A tensor has up to eight slots and 16,384 components. Declare dependencies before use. Slots are numbered from one. Units are opaque labels checked for equality in addition and subtraction. Use 1 for dimensionless entries. There is no unit conversion. Metrics are symmetric, dimensionless and invertible, with either definite or indefinite signature. Inverse pivots below or equal to 10⁻¹² of the largest input magnitude are rejected.

Raising uses the inverse metric. Lowering uses the metric. Contracting requires two different slots on the same space with opposite variance. The trace above is 2.8. Try contracting A directly to see the diagnostic.

For vectors x and u, `project(x,u,g)` computes the component along u using the metric pairing, preserving the units of x. A null line lies in its own orthogonal complement and gives no unique orthogonal splitting. The evaluator rejects that case and numerically near-null directions. The supplied oblique example gives (5,0) and (−2,4) as complementary pieces.

Every calculation in this dialect uses floating-point numbers. A small residual is numerical evidence at the supplied input.
