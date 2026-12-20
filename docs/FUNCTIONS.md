# One bracket, six calls

Open **Workbench → Labs → TensorScript → Jacobi** or run the [example](../examples/functions.tsr) with Node 24.

```text
node src/cli.mjs debug examples/functions.tsr first.inner
node src/cli.mjs check examples/functions.json
node src/cli.mjs lean examples/functions.tsr
```

The bracket takes two endomorphisms of V and returns their commutator. The second function calls the first twice.

```text
space V = 2
def bracket(A : V -> V, B : V -> V) : V -> V
  AB = compose(A,B)
  BA = compose(B,A)
  return sub(AB,BA)
end

def cycle(X : V -> V, Y : V -> V, Z : V -> V) : V -> V
  inner = bracket(Y,Z)
  outerBracket = bracket(X,inner)
  return outerBracket
end

A : V -> V = matrix(1,2,0,1)
B : V -> V = matrix(0,-1,1,0)
C : V -> V = matrix(2,0,1,3)
first = cycle(A,B,C)
second = cycle(B,C,A)
third = cycle(C,A,B)
both = add(first,second)
J = add(both,third)
zero : V -> V = matrix(0,0,0,0)
assert J = zero
```

Follow the first route through the calculation. The inner call computes BC − CB. The outer call computes A times that result minus that result times A. Repeat under the two cyclic permutations of A, B and C. At entry (2,1), the three terms are 0, −4 and 4. Their sum vanishes. Inspect another entry, then replace sub with add in bracket. Predict whether the new operation will still satisfy this test before running it.

All six calls change together. Each invocation has its own intermediate values. The debugger path first.inner.AB means the local AB in the inner call of first. In this invocation A and B are formal parameter names bound to the caller's B and C.

The [generated Lean file](../lean/functions.lean) verifies equality for these particular matrices. A proof for arbitrary endomorphisms needs an additional argument. Expand each nested bracket using distributivity and associativity. Each ordered product appears once with each sign, so the twelve terms cancel in pairs.
