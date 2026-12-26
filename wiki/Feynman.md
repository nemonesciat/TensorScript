# Feynman diagrams

Open the [QED atlas](https://nemonesciat.github.io/Tensor-Space/qed-104.html) or run `tsr qed examples/polarization.qed`. The JSON report gives indices into points and edges starting at zero. File endpoints and displayed names start at one.

```qed
qed 1
vertex 245 205 0
vertex 555 205 0
leg 65 205 0
leg 735 205 0
fermion 1 2 -102
fermion 2 1 -102
photon 3 1 0
photon 2 4 0
```

Each vertex or leg declares x, y, z drawing coordinates. Each line names two distinct previously declared points and a signed bend. A crossing creates no interaction. A cycle carries integration momentum. Moving points leaves the physics unchanged. Save the .qed file to keep the graph.

## Reading the result

Use one incoming and one outgoing fermion and one photon per interaction, one line per external endpoint, at least two labelled endpoints and one connected component. Gluons and scalars are drawing conventions only. Invalid physics leaves topology available and sets qed to null. The CLI returns a nonzero exit status in this case.

All external momenta enter in leg order with the last fixed by their sum. Line momenta follow file direction. Each non-tree internal line receives one independent k. Solving conservation from tree leaves to the root fixes the rest. For C components the cycle count is E − V + C including endpoints. In the example there is one loop, one minus sign and two vertex factors.

The formal amputated kernel uses one massive species in Feynman gauge. Read S(q) as i(γ·q + m)/(q² − m² + i0), D as −iη/(q² + i0) and the vertex as −ieγ^μ. Read each open chain from right to left along the fermion arrows. Sum repeated spinor and Lorentz indices. A closed fermion chain gives a trace and a minus sign. Supply external states, relative fermion exchange signs, the overall conservation delta, a regulator and counterterms separately. See [Tong, QED](https://www.damtp.cam.ac.uk/user/tong/qft/qfthtml/S6.html).

In this sector S = 1 with external legs fixed. Following any fixed external line fixes its vertex, whose three distinct ports fix the next lines. Connectivity propagates this to all vertices. The key compares graphs by trying each external root and visiting ports in canonical order. The labelled key also retains leg order. Matching topology alone cannot establish equality of amplitudes.

## Calculations

In src/feynman.ts, readGraph and graphSource round-trip drawings, analyze returns the report and momentum formats a routed expression. gammaTrace pairs up to eight ordinary four-dimensional gamma matrices with tr(1) = 4. No γ5 or dimensional continuation is assumed.

vacuumShift(r,n) computes a positive spacelike running-coupling correction after subtraction at zero. For r = Q²/m² between 0 and 10⁶ it integrates (2α/π) x(1−x) log(1+r x(1−x)) from 0 to 1 by composite Simpson quadrature, with α = 1/137.035999. Compare even subdivision counts for a convergence diagnostic. The small-r slope is α/(15π). This is a special evaluation for the two-photon bubble only. See [vacuum polarization notes](https://mcgreevy.physics.ucsd.edu/s19/2019-215C-hw02-sol.pdf#page=5).

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
