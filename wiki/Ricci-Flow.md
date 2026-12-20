# Ricci flow and surgery

[Open the laboratory](https://nemonesciat.github.io/Tensor-Space/flow-074.html#ricciFlow) · [Source](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/flow.ts) · [Proof outline](Theory.md#ricci-flow-with-surgery)

Run `node src/cli.mjs flow examples/neck.tsr` with Node 24. This dedicated numerical mode accepts a single evolution and an optional final cut.

```text
flow = neckpinch(0.8, 128)
caps = surgery(flow)
```

## neckpinch

Each interior slice is a two-sphere. The metric is $ds^2+r^2 g_{S^2}$ with arclength $s$ and initial radius $r(x)=\sin x(1-d\sin^2 x)$ on $[0,\pi]$. Choose depth 0 for a round control or 0.76–0.85 for a neck. Choose 64, 128 or 256 intervals. The output contains depth, midpoint index and frames with time, centered arclength s, radius r, radial curvature $K_0=-r_{ss}/r$ and tangential curvature $K_1=(1-r_s^2)/r^2$. The Ricci eigenvalues are $2K_0,K_0+K_1,K_0+K_1$. Compare [Angenent and Knopf](https://arxiv.org/abs/math/0511247).

At fixed material points $r_t=-r(K_0+K_1)$ and the infinitesimal length rate is $-2K_0$ times length. The explicit Euler scheme uses centered differences and trapezoidal integration of the length rate. To keep uniform spacing the grid adds $r_s(uD(L)-D(uL))$ to the radius rate, where $D(s)=\int_0^s -2K_0\,ds$ from the left pole, $L$ is total length and $u$ is fractional position. Step size is 0.16 times squared spacing. Reflection symmetry and a cubic fit with unit slope near the poles close the grid. Pole curvatures are nearby estimates.

Playback samples decreasing central radii until the center falls to 24% of its original radius. Compare the two finest grids and check $r_{mid}^2=1-4t$ for the round control. Time at cutoff is a numerical diagnostic. It does not locate or prove a singularity.

## surgery

Cut the final frame at its positive central minimum and attach two illustrative hemispherical caps with radius profile $b\cos(s/b)$ from the join, where $b$ is the neck radius. Output caps contains two ordered lists of arclength and radius pairs. The round control rejects this operation. The joins match first derivatives in the symmetric model. They lack the curvature control and smoothing required by [Perelman's surgery](https://arxiv.org/abs/math/0303109). Evolution stops at the cut.

## import-lean

Use the [cylinder data](https://github.com/nemonesciat/TensorScript/blob/main/examples/neck.lean) to try a closed component equality.

```sh
node src/cli.mjs import-lean examples/neck.lean > cylinder.tsr
node src/cli.mjs check cylinder.tsr
node src/cli.mjs lean cylinder.tsr > Cylinder.lean
lean Cylinder.lean
```

Supply one declaration per line, for example `def A : List (List Int) := [[1,0],[0,1]]`. All matrices must have the same square shape, size 2–8 with safe integer literals. An optional `example : A = B := by decide` becomes an assertion between previously declared matrices. Unsupported syntax is rejected. The importer reads text as data and never invokes Lean. Check original trusted sources separately. A successful Lean run on the export verifies the generated integer equality only. Neither the translation nor the flow calculation inherits that proof. Never execute untrusted Lean files.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.31.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
