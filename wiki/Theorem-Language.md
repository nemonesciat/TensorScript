# The TensorScript theorem language

Write typed equations in a .thm file. Give a calculation a name, instantiate it on new expressions and combine the results. The checker handles equations in associative rings, including matrix products where order matters. It also handles indexed derivations. This first version is a separate fragment from the [abstract index language](Bianchi.md).

[Second Bianchi walkthrough](Second-Bianchi.md) · [Language implementation](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/theorems.ts) · [Command line](Commands.md)

## A lemma you can use twice

Save the following as example.thm.

```
lemma distribute(a:R,b:R,c:R) : a*(b+c) = a*b + a*c
  normalize

theorem twoRows(x:R,y:R,z:R) : x*(y+z) + y*(z+x) = x*y + x*z + y*z + y*x
  use distribute(x,y,z)
  use distribute(y,z,x)
  sum

theorem reverse(x:R,y:R) : (x*y)*x + (x*y)*y = (x*y)*(x+y)
  use -distribute(x*y,x,y)
  sum
```

From a Node 24 checkout run

```sh
npm ci
node src/cli.mjs theorem example.thm
node src/cli.mjs theorem-lean example.thm > Check.lean
lean Check.lean
```

The first command after installation checks the equations symbolically. The second emits Lean source. The third checks the emitted statements using Lean 4.24.0 with Std. Read the generated definitions and hypotheses as part of reviewing the translation. A JSON report alone does not certify that Lean ran.

## Grammar and rules

One declaration or proof instruction per line. Comments begin with #. Use simple ASCII identifiers starting with a letter. Parameters are local and distinct. Declare dependencies before using them. A file needs at least one theorem.

| Form | Meaning |
| --- | --- |
| `def br(x:R,y:R) = x*y - y*x` | A reusable expression with ordered, typed arguments |
| `lemma name(x:R) : lhs = rhs` | A named equation with a proof immediately below |
| `theorem name(i:I,x:R) : lhs = rhs` | A named equation also reported as a target with its own cost and Lean axiom audit |
| `assume commuting` | Require all direction operators to commute on all ring elements for this claim |
| `normalize` | Unfold definitions, apply the product rule, collect equal ordered words and require zero residual |
| `use name(args)` | Add an instance of an earlier equation. Prefix the name with a minus sign to reverse it. |
| `sum` | Require the goal difference to equal the sum of the instantiated differences. Named calls and products remain opaque. |

R denotes the ring and I labels directions. Expressions use 0, parentheses, addition, subtraction, multiplication, named calls and D(i,x). Multiplication binds most tightly. D is additive, preserves zero and satisfies the Leibniz rule. Reordering derivative directions requires the explicit commuting hypothesis. Multiplication order is always preserved. A proof using a conditional lemma must carry its hypothesis.

The checker accepts no arbitrary axiom declarations. Normalization has finite size and depth limits. Rejection can indicate an unsupported expression, missing premise, incorrect equation or resource limit. It is not by itself a counterexample.

## Reading a report

Each proof node records its source line, equation, declared assumptions, rule, term count and typed lemma applications. Follow uses to earlier nodes. Targets count the dependency closure once per declaration, including the target. The top-level cost covers the entire file. A repeated lemma application is charged at each use.

## Indexed coefficients and equality transport

The [reconstruction experiment](Reconstruction.md) uses fields with one through four ordered slots. A:[I] supplies coefficients A[i] and G:[I I] supplies entries G[i,j]. Each index has sort I. A complete lookup has sort R. Pass a whole family to a lemma by its name. Substitution renames the family and the indices together.

```
def square(x:R) = x*x
lemma same(A:[I],i:I) : A[i]+0 = A[i]
  normalize
theorem transported(B:[I],j:I) : square(B[j]+0) = square(B[j])
  use same(B,j) through square
  sum
```

The through rule applies the same declared unary ring-valued operation to both sides of an established equation. Lean emits congrArg. Reversing the transformation itself would require separate evidence of injectivity.

The unfold rule opens exactly the outer definition on the left. The result must match the right structurally. Lean checks the equality by reflexivity. Its cost counts additive occurrences on both sides after that one unfolding. Indexed families are functions of ordered directions. They carry no automatic variance, summation, basis-change law or multilinearity claim.

The initial language supports first-order ring equations with these fixed calculus rules. General quantification over propositions, implicit contractions, imports across proof files, arbitrary hypotheses and automatic proof search remain outside this fragment.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
