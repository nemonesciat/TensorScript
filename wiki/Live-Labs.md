# Live laboratory nodes

[Play a coupled graph](https://nemonesciat.github.io/Tensor-Space/live-077.html#liveFlow) · [Operators](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/live.ts) · [Evaluator](https://github.com/nemonesciat/TensorScript/blob/main/src/live.ts)

Run `node src/cli.mjs live examples/liveFlow.live 0.5` using Node 24. Change the final argument to sample another clock value in [−2,2]. The default is zero. The same graph can run in Workbench Source.

```live
Clock = scalar(t)
Ricci = flowLab(0.8,Clock,0.5)
Seed = vector(Clock,0.3,0.1)
Heading = feedbackLab(Seed,16,1)
Cloud = cloudLab(Ricci,Heading,0.08)
Volume = det(Cloud)
```

The seed encodes phase and two memory components. This example chooses to interpret the resulting triple as a spatial direction. That choice couples two models and carries no geometric theorem. Set the last feedback argument to 0 to compare against the input vector. Volume is the signed determinant. Its absolute value is the volume ratio.

[Compare metric strengths in a research notebook](Notebook.md)

## Recurrent networks

[Play the feedback experiment](https://nemonesciat.github.io/Tensor-Space/loops-078.html#liveLoop) · [Add one tick of metric lag](https://nemonesciat.github.io/Tensor-Space/loops-078.html#liveLag)

Run **node src/cli.mjs live examples/liveLoop.live -2** and compare with the result at 0. With a delay anywhere in the graph the clock snaps to the nearest of 25 ticks k = round(6(t+2)), with ties rounded up. Each tick uses t = k/6 − 2. Seeking replays from tick zero with fresh state. Graphs without delays retain continuous time.

```live
Seed = vector(0.2,0.7,0.1)
State = delayVector(Seed,Response)
Metric = metricLab(State,2)
Memory = feedbackLab(State,16,1)
Response = raiseLab(Metric,Memory)
Size = det(Metric)
Speed = norm(Response)
```

A delay reads Initial on tick zero. All Next inputs are sampled after the entire tick and become available together at the next one. Next must name a result of the same kind, even at tick zero. Initial must be acyclic and is evaluated each tick. Workbench supports delays at project scope.

The example interprets the three outputs of a Paper XIV step as covector coefficients α in a fixed Euclidean frame. The current vector v induces a metric G. Solving G w = α gives the next state w. This is a discrete model built for the workshop. The metric rule and the interpretation of the feedback triple are choices of the model. No field equation or stability theorem is assumed.

Check det G = 1 + gain ‖v‖²/(1 + ‖v‖²). The square root gives the volume density. Set gain to zero to recover w = α. In the lagged example the response uses the preceding metric, starting from the identity.

## Operations

Inputs are ordered as shown below. Wire a named result of the required type or supply a literal scalar. Map outputs have nine components in row-major order. The standalone live evaluator also accepts scalar, vector, matrix (nine entries in row order), apply, norm, trace and det. It accepts up to 64 single-line assignments, forward references and # comments. Every cycle must cross a Next port. Nonfinite results are rejected. General Workbench expressions outside this subset require Tensor Space.

| Call | Returns | Parameters |
| --- | --- | --- |
| delayScalar(initial,next) | Scalar | One tick of scalar memory. |
| delayVector(initial,next) | Vector | One tick of three-component memory. |
| delayMap(initial,next) | Map | One tick of 3 × 3 map memory. |
| metricLab(v,gain) | Map | G = I + gain vvᵀ/(1+‖v‖²), gain from 0 to 4. |
| raiseLab(G,α) | Vector | Cholesky solve for symmetric positive definite G. |
| `flowLab(depth,clock,slice)` | Ricci map | Depth 0.76–0.85, or 0 for round. Slice 0–1 along the meridian. |
| `leftLab(depth,clock,slice)` | Left Ricci map | Same inputs, excluding round. Clock starts at surgery. |
| `rightLab(depth,clock,slice)` | Right Ricci map | Reverse the slice fraction for the mirror point. |
| `reliefLab(height,width,clock)` | Ricci map | Height ±0.4, width 0.55–1.6. One centered Gaussian hill with a flat third axis. |
| `feedbackLab(seed,base,rounds)` | Vector | Three components θ, x, y. Base 4, 8, 16 or 32, or 0 to disable the memory turn. Integer rounds 0–32. |
| `cloudLab(ricci,direction,duration)` | Separation map | Symmetric map in a 3D orthonormal frame, nonzero vector and duration 0–1. |

## Interpretation

Clock inputs saturate at −2 and 2. The [rotational solver](Ricci-Flow.md) uses 128 intervals and retains up to four trajectories. It interpolates the two sectional curvatures in physical time at the nearest grid slice. The slice follows fractional arclength, not a marked particle. Parent and child clocks span different physical intervals. The relief node uses the nearest of 97 samples along its central geodesic, returning diag(K,K,0).

The cloud normalizes the input to u and uses P = I − uuᵀ. In three dimensions the Jacobi operator is T = P Ric P + (Ric(u,u) − tr(Ric)/2) P. A fourth-order Runge–Kutta integration advances J″ = −TJ, J(0) = I and J′(0) = 0. Each evaluation freezes T over its own short interval. The outer clock selects a new experiment. It does not integrate a cloud along the entire time-dependent metric. The duration times the square root of the maximum absolute row sum of T must be at most 16.

[Metric sculptor example](https://github.com/nemonesciat/TensorScript/blob/main/examples/liveRelief.live) · [Mirrored branches](https://github.com/nemonesciat/TensorScript/blob/main/examples/liveCaps.live)

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.44.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
