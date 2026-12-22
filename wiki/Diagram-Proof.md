# Diagrammatic proof laboratory

Open **Diagram translator → Proof lab** in [Tensor Space](https://nemonesciat.github.io/Tensor-Space/proof-103.html). These two guided derivations start from fixed geometric expressions. Each card is a signed occurrence. Drag it onto a partner or select two cards. The checker verifies the signs, ordered factors, slots and active premise before accepting a cancellation. Use Hint to find the partner and Step to perform one move. Scrub the history to revisit an earlier state. A new move replaces the subsequent steps.

## First Bianchi

The three cyclic curvature terms expand into twelve occurrences. The convention is Γᵃᵦ꜀ for the a component of ∇꜀ eᵦ. The two lower slots can be exchanged throughout the chart under torsion freedom. Pair a positive derivative with its negative partner at the same derivative direction. For a product, keep the contracted wire and outer factor fixed. Three derivative pairs and three product pairs close the sum. Pointwise symmetry at a single point does not suffice for differentiating an equality of fields. See [First Bianchi](First-Bianchi.md).

## Second Bianchi

With x, y, z the connection coefficients in directions i, j, k, expand F(j,k) = Dⱼ z − Dₖ y + [y,z] and the cyclic sum of Dᵢ F(j,k) + [x,F(j,k)]. The derivations satisfy Leibniz in a possibly noncommutative ring. Keep the factors in order. Each row contributes fourteen terms.

Turn off commuting directions. Twelve first-derivative pairs and six cubic pairs cancel. The six remaining terms form the defect [Dᵢ,Dⱼ]z + [Dⱼ,Dₖ]x + [Dₖ,Dᵢ]y. You can export that equation. With commuting directions three additional pairs vanish. See [Second Bianchi](Second-Bianchi.md).

## Reproduce a proof

Save the JSON history, then run these commands.

```sh
tsr diagram-proof moves.json
tsr diagram-proof moves.json source
tsr diagram-proof moves.json lean > Replay.lean
lean Replay.lean
```

The format `tensorscript/diagram-proof/1` records identity (first or second), a boolean premise and an ordered list of pairs of occurrence IDs in moves. Each ID can be consumed once. Partial traces can be replayed. Export requires a closed identity or the complete defect equation.

First Bianchi exports a TensorScript .tsr goal for `tsr bianchi`. The JSON and generated Lean retain the chosen pair order. Second Bianchi exports a .thm program for `tsr theorem` with three expansion lemmas, one equation per cancellation and a final sum. Lean checks the algebra under the stated assumptions when you run it. A downloaded file alone carries no verification status. This lab does not certify arbitrary diagrams or establish the hypotheses for a particular manifold.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
