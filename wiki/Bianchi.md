# Abstract indices and the Bianchi identities

[Second Bianchi with typed lemmas](Second-Bianchi.md) · [Full coordinate proof in Lean](First-Bianchi.md) · [Launch the workshop](https://nemonesciat.github.io/Tensor-Space/bianchi-082.html#bianchi) · [Fixed component algebra](Algebra.md)

The examples here use explicit slots. [Automatic covariant differentiation](Connections.md) generates the expansions directly from a connection.

## A dimension-free calculation

```abstract
abstract V
symbol R : [V* V* V* V*]
assume antisymmetric(R,1,2)
assume antisymmetric(R,3,4)
assume cyclic(R,2,3,4)
Left = R[_a,_b,_c,_d]
Right = R[_c,_d,_a,_b]
prove Left - Right = zero
```

The last assumption says R(abcd) + R(acdb) + R(adbc) = 0. These three terms need only sum to zero. Individual rotations need not agree. The two skew symmetries and the cyclic sum imply exchange of pairs in characteristic zero.

## Reproduce the four experiments

Run `node src/cli.mjs abstract examples/bianchi-1.tsr` with Node 24. Change the number to select an experiment. A nonzero remainder sets exit status 1. Use `ir` for the parsed graph or `abstractReason(source)` for the full reduction.

1. **First Bianchi.** Expand the cyclic sum of Rᵃ_bcd in a coordinate frame. A represents the connection and B its first partials. The lower connection slots are symmetric for a torsion-free connection. Differentiating this symmetry gives the corresponding swap on B. Twelve signed products cancel.
2. **Pair exchange.** Use the first identity as a premise after lowering the first slot, together with skew symmetry in each pair. Drop cyclicity to see two surviving products.
3. **Differential Bianchi.** For a connection on W over coordinates on V, put Fᵢⱼ = ∂ᵢAⱼ − ∂ⱼAᵢ + [Aᵢ,Aⱼ]. Expand the three cyclic terms ∂ᵢFⱼₖ + [Aᵢ,Fⱼₖ]. The 42 signed terms cancel using commutation of mixed partials. B and C encode derivative slots explicitly. TensorScript checks the supplied expansion. It does not differentiate the connection here.
4. **Contracted Bianchi.** Dₑₐᵦ𝒸𝒹 stands for ∇ₑRₐᵦ𝒸𝒹. Assume the cyclic identity on slots 1,2,3 and skew symmetry within each curvature pair. Contract against two symmetric h factors. For a Levi-Civita connection, h represents the inverse metric and ∇h = 0 gives the interpretation ∇ₑ Scal − 2 div(Ric)ₑ = 0. The solver checks the contraction under the declared slot rules. This example supplies the differential identity separately.

## Reading the trace

Begin with one or more `abstract` spaces. Declare symbols with typed slots, followed by assumptions. Swaps use two distinct one-based slots, cyclic sums use three. Their types must agree. Assign signed sums of space-separated indexed products to names. Finish with one zero goal, optionally weighting names with integer multipliers. Each assignment shares a free-index signature. Bound labels appear once up and once down in one space per monomial.

Dummy names are replaced by numbered labels and scalar entries sorted. Enumerating the allowed permutations yields linear relations on these products. Exact elimination keeps rational coefficients. Inspect the input, reduced contribution, running total and final residual. Reduced representatives may change when the rule order changes. Zero is invariant. A remaining term indicates an open goal under these rules. A diagram projects the coefficients for illustration. Only the full residual decides closure.

This is a bounded characteristic-zero reasoning system. It uses no dimension, component sampling, automatic metric identities or built-in Lean checker. The separate abstract-lean exporter can emit a conditional integer implication. A product can have six factors and four contracted pairs. The orbit limit is 256 products. Split a calculation when a resource limit is reached.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
