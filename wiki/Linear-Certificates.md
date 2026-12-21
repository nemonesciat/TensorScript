# Dimension-independent map laws and linear certificates

**Start with tensors, then ask what survives a change of coordinates.** A vector, a covector and a map can all change their entries while a final scalar stays fixed. TensorScript can show which adjacent maps cancel, check the same calculation with rational arrays and generate a Lean theorem that mentions no array size.

TensorScript is a tensor-first language for stating and exploring these claims. A numerical example tests one instance. A symbolic derivation records why the expression reduces. A successful Lean check establishes the exported proposition under its hypotheses. The translation and the choice of hypotheses still matter.

## A one-sided inverse

Save this as projection.law. A law uses unsized space declarations. A map from U to V may be rectangular.

```tsr
domain Rat
space U
space V
symbol P : U -> V
symbol L : V -> U
assume leftInverse(L,P)
Q = compose(P,L)
QQ = compose(Q,Q)
prove QQ = Q
```

The word P L P L loses its middle L P and becomes P L. Thus Q is a projector. Only L P = id on U was assumed. Take P(x) = (x,0) and L(x,y) = x. Then Q(x,y) = (x,0), which explains why equating Q to the identity on V would be wrong.

```sh
node src/cli.mjs map-law projection.law > trace.json
node src/cli.mjs replay-law projection.law trace.json
node src/cli.mjs map-law-lean projection.law trace.json > Projection.lean
lean Projection.lean
```

The trace binds the source and each side of every claim. Positions and premise numbers start at one. Each position refers to the current word. Replay checks that the indicated pair matches the premise and both sides finish at the same word. It accepts other valid orders of cancellation. Without a trace the Lean exporter uses the default left-to-right reduction. An open result means this reduction did not close the goal. It is not a refutation.

Map laws admit map, vector and covector symbols, identity, compose, apply, pull and pair. They use the named-slot checker for typing. The checker uses placeholder sizes solely to parse declarations. Proof search never enumerates coordinates. For composition-only proofs Lean interprets maps as arbitrary functions and proves equalities pointwise. [Additive maps and rank–nullity](Rank-Nullity.md) extend this language with signed sums and dimension claims using Mathlib. Determinants, trace and arbitrary index sums still need fixed dimensions. Use [component conformance](Conformance.md) for those operations in fixed dimensions. A word has at most 128 factors. The exact specialization also inherits the definition and assertion limits of the concrete compiler.

## Two examples to run

The [frame law](https://github.com/nemonesciat/TensorScript/blob/main/examples/conformance/frames.law) changes basis at both ends of A. With L = P⁻¹ and R = Q⁻¹, the new map is R A P, the vector is L x and the covector is f Q. The readout f Q R A P L x reduces to f A x. The [sample](https://github.com/nemonesciat/TensorScript/blob/main/examples/conformance/frames-input.tsr) uses a 3 × 2 map. Both readouts equal 78.

The [split law](https://github.com/nemonesciat/TensorScript/blob/main/examples/conformance/split.law) takes A = Y R, R J = I and L Y = I. The generalized inverse G = J L satisfies A G A = A and G A G = G. Both A G and G A are projectors. These hypotheses do not imply orthogonality.

```sh
node src/cli.mjs map-law examples/conformance/frames.law examples/conformance/frames-input.tsr
node src/cli.mjs map-law examples/conformance/split.law examples/conformance/split-input.tsr
```

The sample must supply rational literals of the declared types. The command checks all inverse premises before accepting the specialization. The symbolic and exact sections of the report keep the two conclusions separate.

## Verify a rank and a solution family

Save this as system.tsr.

```text
domain Rat
space V = 3
space W = 2
A : V -> W = matrix(0,2,4,1,0,3)
b : W = vector(1,2)
```

```sh
node src/cli.mjs linear-certificate system.tsr A b > system.json
node src/cli.mjs replay-linear system.tsr system.json
node src/cli.mjs linear-lean system.tsr system.json > System.lean
lean System.lean
```

Omit b to certify the map alone. The report names the checked inputs. Compare those names to your intended problem. Replay requires the same source text and verifies the witnesses using exact dot products without rerunning elimination.

| Witness | What replay checks |
| --- | --- |
| E and F | EA is in reduced row echelon form and EF = FE = I. |
| Image columns Y and first r reduced rows R | A = Y R and the first r rows L of E satisfy L Y = I. This proves spanning and independence. |
| Domain basis B and coordinate map C | B contains the pivot coordinate vectors followed by the kernel vectors. C reads R and the free coordinates. BC = CB = I and A kills the kernel columns. |
| Solution | A particular vector maps to b. Every other solution differs by a kernel vector. |
| Inconsistency | A covector w satisfies wA = 0 and wb ≠ 0. |

Here rank is 2, nullity is 1 and every solution is (2, 1/2, 0) + t(−3, −2, 1). The Lean export includes the scalar witness equations and a kernel characterization for every rational input vector. With b it also characterizes every solution or proves the system inconsistent.

The separate [Lean splitting theorem](https://github.com/nemonesciat/TensorScript/blob/main/lean/SplitLinear.lean) proves the general fiber description and uniqueness of the free parameter from a coordinate isomorphism and a split image map. It assumes those witnesses. The concrete exporter checks instances independently. The [rank-lean command](Rank-Nullity.md) now connects the split witnesses to a general dimension theorem. The elimination algorithm itself remains outside the proof. Run Lean 4.24.0 on each generated file. Large proofs can exceed tactic limits.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
