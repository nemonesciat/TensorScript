# Ricci flow and surgery

[Open the laboratory](https://nemonesciat.github.io/Tensor-Space/surgery-075.html#surgeryProof) · [Source](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/flow.ts) · [Proof outline](Theory.md#ricci-flow-with-surgery)

Run `node src/cli.mjs flow examples/neck.tsr` with Node 24. This dedicated numerical mode accepts a single evolution and an optional cut and continuation.

```text
flow = neckpinch(0.8, 128)
caps = surgery(flow)
```

## neckpinch

Each interior slice is a two-sphere. The metric is $ds^2+r^2 g_{S^2}$ with arclength $s$ and initial radius $r(x)=\sin x(1-d\sin^2 x)$ on $[0,\pi]$. Choose depth 0 for a round control or 0.76–0.85 for a neck. Choose 64, 128 or 256 intervals. The output contains depth, midpoint index and frames with time, centered arclength s, radius r, radial curvature $K_0=-r_{ss}/r$ and tangential curvature $K_1=(1-r_s^2)/r^2$. The Ricci eigenvalues are $2K_0,K_0+K_1,K_0+K_1$. Compare [Angenent and Knopf](https://arxiv.org/abs/math/0511247).

At fixed material points $r_t=-r(K_0+K_1)$ and the infinitesimal length rate is $-2K_0$ times length. The explicit Euler scheme uses centered differences and trapezoidal integration of the length rate. To keep uniform spacing the grid adds $r_s(uD(L)-D(uL))$ to the radius rate, where $D(s)=\int_0^s -2K_0\,ds$ from the left pole, $L$ is total length and $u$ is fractional position. Step size is 0.16 times squared spacing. Reflection symmetry and a cubic fit with unit slope near the poles close the grid. Pole curvatures are nearby estimates.

Playback samples decreasing central radii until the center falls to 24% of its original radius. Compare the two finest grids and check $r_{mid}^2=1-4t$ for the round control. Time at cutoff is a numerical diagnostic. It does not locate or prove a singularity.

## surgery

Cut the final frame at its positive central minimum and attach two caps with radius profile $b(c+(1-K_0b^2)\sin^2(s/b)c^3/2)$ with $c=\cos(s/b)$ from the join, where $b$ is the neck radius. Output caps contains two ordered lists of arclength and radius pairs. The round control rejects this operation. The joins match radius, zero slope and the estimated second derivative $-K_0 b$ in the symmetric model. The added term vanishes cubically at the new pole. They lack the curvature control and smoothing required by [Perelman's surgery](https://arxiv.org/abs/math/0303109). Without a continuation statement the calculation stops at the cut.

## import-lean

Use the [cylinder data](https://github.com/nemonesciat/TensorScript/blob/main/examples/neck.lean) to try a closed component equality.

```sh
node src/cli.mjs import-lean examples/neck.lean > cylinder.tsr
node src/cli.mjs check cylinder.tsr
node src/cli.mjs lean cylinder.tsr > Cylinder.lean
lean Cylinder.lean
```

Supply one declaration per line, for example `def A : List (List Int) := [[1,0],[0,1]]`. All matrices must have the same square shape, size 2–8 with safe integer literals. An optional `example : A = B := by decide` becomes an assertion between previously declared matrices. Unsupported syntax is rejected. The importer reads text as data and never invokes Lean. Check original trusted sources separately. A successful Lean run on the export verifies the generated integer equality only. Neither the translation nor the flow calculation inherits that proof. Never execute untrusted Lean files.

## continueFlow

Run [surgery.tsr](https://github.com/nemonesciat/TensorScript/blob/main/examples/surgery.tsr) with `node src/cli.mjs flow examples/surgery.tsr`.

```text
flow = neckpinch(0.8, 128)
caps = surgery(flow)
branches = continueFlow(caps)
```

Each component starts its own clock at surgery. Resample each capped profile by linear interpolation on a uniform arclength mesh with at least 128 intervals. Both poles now evolve independently. Follow the two frame arrays in branches for 0.012 additional time units. Samples at the same frame number may differ slightly in elapsed time. The mirror comparison uses the common final time. This short continuation makes no claim about extinction. Changing resolution affects the results, especially the pole estimates.

## Proof workspace

Choose a node in the workshop schematic to revisit its metric or inspect an obligation. Compare the left and right traces, then follow the gluing argument back to the parent. Symmetry alone does not establish the topology.

```sh
node src/cli.mjs flow-proof examples/surgery.tsr
node src/cli.mjs flow-lean examples/surgery.tsr > Surgery.lean
lean Surgery.lean
```

The trace lists each node and its direct dependencies. The Lean export checks reflection of 17 final samples rounded to millionths and two inequalities on the rounded midpoint radii. It assumes the gluing implication and both sphere hypotheses for reconstruction. Lean sees integer literals and propositions. It has no proof that these numbers arose from a Ricci flow or that the surgery is geometrically admissible.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.45.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
