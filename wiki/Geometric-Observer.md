# Geometric Observer and Reconstruction

[Open the laboratory](https://nemonesciat.github.io/Tensor-Space/geometry-observer-114.html) · [Adaptive instruments](Adaptive-Instruments.md)

Run `tsr geometric-observer examples/seams.observer.json` or import `geometricObserver` from src/geometric-observer.ts. Use a connected graph of one to nine seams. Each edge joins two distinct uppercase patch letters in alphabetical order, with a sign of 1 or −1 and an integer cost from 1 to 1000. List distinct revealed edge names in visible. Choose detect or reconstruct.

## A normalized section

On this graph, with no filled triangles, a rank-one rational local system transports a value by a sign across each edge. Fix the alphabetically first patch to +1. The constant zero section always exists. We ask whether the prescribed nonzero seed extends. A negative product around a loop forces a sign reversal and prevents extension. If every cycle product is positive, transport along paths is independent of the path. Connectedness gives uniqueness.

Enumerate normalized patch signs. Each assignment produces one distinct transition pattern by multiplying endpoint values. Filter the possible seam patterns by what has been read. No extending pattern means obstruction. If every remaining pattern extends, existence is certain but patch values may still vary. Otherwise the detection question remains open. The witness pair gives two completions agreeing on every revealed sign but requiring different outputs for the chosen goal.

## Read prices

The observer uses the same binary decision recurrence as [adaptive instruments](Adaptive-Instruments.md). Unread signs are independent fair choices. Detect asks for yes or no. Reconstruct asks for all patch signs or one blocked verdict. Fixed reads work on every input. Mean and worst optima minimize their respective costs independently. Remaining prices exclude reads already paid. Hindsight searches all subsets using the full sample. The cheapest revealed inconsistent subset is a negative cycle since any inconsistent set contains one and all prices are positive.

In the example the loop ABC costs 3, DEF costs 6 and the bridge CD costs 9. Detection can skip CD, so fixed cost is 9. Reading ABC first gives mean 6 and worst 9. When both loops agree, CD is needed to reconstruct the second triple. The instrument charges only distinct visible signs. Editing a sign changes the experiment. The complete JSON, hindsight and generated sheaf source expose hidden data.

## Independent check

The source field gives all transition equations for the existing rational descent solver. Run `tsr descent example.sheaf` on the exported sheaf. The last solution is the normalized section or null. Tests cross-check every assignment of the two-loop example. This is finite graph descent with exact signs. Higher-rank transports, filled simplices and formally verified optimization are outside this experiment.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
