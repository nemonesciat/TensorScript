# Arithmetic realizations

[Program](https://github.com/nemonesciat/TensorScript/blob/main/examples/realization.thm) · [Generated Lean](https://github.com/nemonesciat/TensorScript/blob/main/lean/Realization.lean) · [Paper XXXV](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/blob/main/notes/visibility/paper-xxxv-realizations.pdf) · [Finite simulation in Lean](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/blob/main/lean/ATG/RoundedDynamics.lean)

What changes when we round between two operations? Read a pair as 4x − 3y. Write a value z as (3z, 4z). Reading immediately after writing gives zero, so an exact centered update that uses only this readout and writes in this form loses all information by step two.

But duplicating a sign (x,x) preserves it under readout. When the center is a half-grid point, rounding a small nonzero write produces two copies of its sign in centered binary coordinates. A suitable linear map between reading and writing implements an arbitrary finite transition table on an invariant code. In a frame whose first axis reads (4x − 3y)/5, the first coordinate becomes constant in one update and all coordinates in two.

The vanish, duplicate, orthogonal and leakage identities check the algebra, even for noncommuting expressions. The separate ATG proof implements a finite table, integer division and one-step simulation. Norm estimates and the change of quantization frame are proved in the manuscript.

~~~sh
node src/cli.mjs theorem examples/realization.thm
node src/cli.mjs theorem-lean examples/realization.thm > Check.lean
lean Check.lean
~~~

See also [Schedule order](Schedule-Order.md).

## Revision 2 · Enforcing the whole recurrent graph

With offsets, constantSecond leaves a bias but no input dependence. The errorChannel theorem says exactly how a write error reenters the next score. Rounding occurs before the cancellation. It preserves a decision about the sign of the write. It cannot recover an already erased state.

For a threshold controller, one reset bit suffices to funnel every finite grid trajectory into the intended code. Empty inputs choose a default. Multiple active labels raise the bit. A raised bit forces the default on the next step. [ATG.Entire](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/blob/main/lean/ATG/Entire.lean) verifies the Boolean controller. The lattice trapping argument and the unbounded-tape construction are written proofs in the paper.

## Revision 3 · What information crossed the rounding step?

For F(x) = Ax+b write e(x) = Q(F(x))−F(x). The errorFactor and errorDifference theorems expand the next pre-rounding value. When A² = 0 the only input-dependent term left is Ae(x). On periodic states even this projected error must be injective, since two rounded steps permute those states. Losing any two of their distinctions would merge their successors.

The telescope identity is the local step of a rank-one construction. Label state j by j leading ones followed by zeros. Use successive differences of a prescribed transition table as the weights of a scalar readout. The prefix sum plus the initial value recovers the desired label. A bank of thresholds writes it back in the same code. [ATG.RankOneOrder](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/blob/main/lean/ATG/RankOneOrder.lean) checks the finite prefix calculation, time iteration, integer threshold and error injectivity. The paper proves when a change of frame and grid origin implements this scheme with a fixed linear tensor.

## Programming the read direction

Paper XXXV, draft 4, keeps the grid, bias and write direction fixed. A reference bit supplies the first table entry. Each successive prefix bit adds an adjacent difference. A control coordinate rounds to zero on the code but contributes to the exact bias pairing. The correction here denotes its entire weighted contribution.

`fixedReference` and `neutralBias` check the three-entry read and cancellation in the ring language. The latter preserves multiplication order. Neither proves a rounding inequality, an orthogonal realization or a program count. See the [construction and proofs](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/tree/main/notes/visibility).

## Circuit wiring by orientation

[Paper XXXV, Theorem 16](https://nemonesciat.github.io/Arithmetic-Tensor-Geometry/applied/xxxv-16/) uses four coordinates per signal slot. The read is x − y − p − q. Writing the same increment to x and y preserves the exact read. Two quarter controls cancel the half-unit bias. After rounding only the first bit remains. A sparse reflection pairs a spare read direction with a source slot. A NAND gate reads two such slots.

`wireNeutral` and `wireWrite` certify cancellation. `wireSwap` checks the scaled scalar swap identity after reduction to the two directions. Orthogonality, threshold margins and circuit simulation require the separate geometric and integer arguments. See the [compiler](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/blob/main/experiments/04-realizations/wire_frame.py).

## Routing, repair and the radix

[Paper XXXV](https://nemonesciat.github.io/Arithmetic-Tensor-Geometry/applied/xxxv-20/) distinguishes the spatial mesh from coordinates stored at a site. [Paper XXXVI](https://nemonesciat.github.io/Arithmetic-Tensor-Geometry/applied/xxxvi-1/) asks when a radix permits an orthogonal change that alters the recurrent graph.

For binary arithmetic the smallest mixing block has four coordinates. The numerator of the reflection is twice the identity minus the all-ones matrix. `dyadicSize` checks its squared scale and `dyadicReturn` checks the first component after two applications. The remaining components follow by cyclic relabelling. `balancedReset` explains why adding the same exact shift to two coordinates erases the shift from the next difference. These algebraic checks do not certify the number-theoretic lower bound or the fault model.

## A five-coordinate communication link

Compose the four-axis reflection on positions 1–4 with a second on 2–5, rounding only after both. With the denominator four cleared, `overlapRow` computes row two and `overlapLast` computes row five. The other interior rows follow by permuting b, c and d. Scaling the untouched axis at each stage is essential.

[Paper XXXVI](https://nemonesciat.github.io/Arithmetic-Tensor-Geometry/applied/xxxvi-4/) uses these coefficients to transmit a signed coordinate pulse in one orientation and suppress it in another. The identities verify two matrix rows. Quantization and the mesh cut require separate arguments. Compare [the exact experiment](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/blob/main/experiments/04-realizations/exchange.py).

## Prediction from dependent questions

For signs a and b, two coordinates a and ab recover b by multiplication because a² = 1. The unconditional identity `recoverParity` leaves the residual a²b − b visible. `updateParity` isolates the commutator a(ub − bu)v, which vanishes for ordinary sign changes. `undoShear` recovers a after adding a multiple of b, so invertibility alone does not select angles.

[Paper XXXVII](https://nemonesciat.github.io/Arithmetic-Tensor-Geometry/applied/xxxvii-2/) distinguishes the state count from the dimension of a linear readout. These symbolic equations and their Lean exports check algebra, not training convergence or the optimal error bound.

## Internal transport on parallel paths

For standing sine waves vanishing at both ends, let e and o sum amplitudes on paths containing even and odd numbers of half waves. The two derivative constraints, up to signs and a common factor, are e + o and e − o. Adding and subtracting recover twice each sum. Deducing e = o = 0 from zero outputs requires that doubling be injective. This fails in characteristic two.

`portBalance` keeps both product orders in the expansion. Over the reals it relates the squared boundary residual to the squared sums. `scaleSquare` displays both cross terms before commuting scalars. [Paper XXXVIII](https://nemonesciat.github.io/Arithmetic-Tensor-Geometry/applied/xxxviii-3/) uses these identities in a scalar wave model. The program does not establish wave confinement, the prime bound or a particle model.

## Can a measurement leave the bond at rest?

A two-site field drives a harmonic bond. Removing charge a moves its equilibrium by a/2. After half a period the displacement has reversed, so a second removal b leaves displacement (b − a)/2 and zero velocity. For equal removals the bond is at its new equilibrium. Charge is still lost.

In [the readout theorem](https://nemonesciat.github.io/Arithmetic-Tensor-Geometry/applied/xxxviii-9/), twice the displacement and velocity form a plane vector. Its squared length divided by eight gives the excess energy. `quietPair` and `residualPair` check the half-turn algebra. `endpointPrice` checks how two equal contributions (x,y) and (x,−y) cancel perpendicular to the middle of the observation window. The dynamics, noise assumptions and optimality proof are in the manuscript.

## Transporting a record

A moving pulse can remember which way its internal phase winds. [Paper XXXVIII](https://nemonesciat.github.io/Arithmetic-Tensor-Geometry/applied/xxxviii-12/) distinguishes changing that record from moving the entire pulse.

* `splitCharge` subtracts two pure cubes from the cube of a sum. Six mixed words survive. For scalar channel charges a and b, commuting factors gives 3ab(a+b). Equal splitting maximizes this deficit at fixed total charge.
* `boostCurvature` subtracts twice the energy at the middle momentum from the two endpoint energies. In units with unit inertia and doubled energy the answer is twice the squared step. The common internal energy disappears.

Both checks work with ordered products. They do not assume the field equations or prove the existence of a pulse. The continuum argument and the exact barrier require the manuscript hypotheses.

## Massless waves and inertial probes

A nonlinear field connecting two distinct vacua can move with energy E and momentum P satisfying E² − P² = M² in units with wave speed one. The ordered product in `orderedRest` also contains PE − EP. It cancels for scalar energy and momentum. The identity alone cannot establish the existence of the moving field.

[Paper XXXIX](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/blob/main/notes/visibility/paper-xxxix-inertia.pdf) probes an unknown angular metric f by changing the known interaction. Two complementary weights 1 ± t give readings whose sum isolates the baseline and whose difference isolates the weighted term. `probeBaseline` and `probeContrast` check the integrands with ordered products. Continuum recovery requires a separating family of calibrated probes.

## Which scale belongs to the record?

[Paper XXXVIII](https://nemonesciat.github.io/Arithmetic-Tensor-Geometry/applied/xxxviii-16/) bounds the product of mean square radius and mean translational inertia for records read with bounded error. Dilating the shapes scales one by the square of the dilation and divides the other by it. `scaleBudget` checks the associative regrouping in the cleared product. Interpreting a scale as a central invertible scalar requires additional assumptions.

[Paper XXXIX](https://nemonesciat.github.io/Arithmetic-Tensor-Geometry/applied/xxxix-9/) uses two instruments to recover an interaction and an angular metric. `recoverPair` checks the ordered product of two recovered baseline terms. The continuum moment argument and coordinate calibration are separate hypotheses.

## Charging the support

[Paper XL](https://nemonesciat.github.io/Arithmetic-Tensor-Geometry/manuscripts/xl.pdf) represents r supporting directions by r orthogonal occupied oscillator modes. The odd levels sum to r². `frameStep` checks the marginal increase. For one direction and equal prices, a fixed support leaves one geometric series of excitations. A writable support allows two. `writableBalance` clears the denominator of the resulting balance equation, and `ratioClear` factors the two-step denominator. These ordered polynomial checks use u as a parameter, specialized to the identity for scalar formulas. The choice of a positive root and the information bounds require the order and analytic arguments in the paper.

## Paper XLI · A persistent phase record

[Paper and proofs](https://nemonesciat.github.io/Arithmetic-Tensor-Geometry/manuscripts/xli.pdf) · [Finite search](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/tree/main/experiments/09-scale)

For m modes of tension price a and N excitations of action coefficient b, substitute x = amR and y = bN/R at radius R. In commuting scalars, `carrierGap` says the squared energy exceeds 4abmN by exactly (x−y)². `pointerCross` tracks both cross terms when a separate pointer shares that radius. In a general ring the product order matters. The equations leave positivity, physical scale, fault assumptions and the Fourier decoding argument to the paper. Try swapping p and n in just the final product. The checker should reject the change.

## Paper XLII · Recovering relative records

[Paper](https://nemonesciat.github.io/Arithmetic-Tensor-Geometry/manuscripts/xlii.pdf) · [Exact experiment](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/tree/main/experiments/10-geometry)

A site stores differences from other sites. If some records disappear, a reader can correct its first estimate using just the surviving links. Write A for the identity minus the live unit-weight Laplacian divided by the site count. Apply `threeReads` to a centered input represented as one matrix column. The remaining residual is A³ applied to that input. The order matters. Moving the input to the left of the last A is an invalid rewrite. The norm estimate and spectral lower bound require the written proof. The scalar specialization of `hubSquare` expands the squared discrepancy in surviving weight at one site.

## Paper XLIII · Calibrating a comparison from the others

[Paper](https://nemonesciat.github.io/Arithmetic-Tensor-Geometry/manuscripts/xliii.pdf) · [Exact experiment](https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/tree/main/experiments/11-calibration)

Delete one edge from a cycle. The path resistance is the sum of the other resistances. After division by n−1, `contrastFlip` gives a sign reversal and contraction of each difference. Reusing the oriented samples is a separate operation. In `reuseResidual`, substitute the all-ones matrix for j and the identity for u. Using j² = nj then gives amplification by 1−n. The ordered terms in `splitArc` explain why one can combine the cross terms for scalars but cannot freely swap them in a matrix expression. These checks cover the polynomial parts only.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
