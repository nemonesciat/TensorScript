# Crossing a seam

Cut a flat strip into patches. Give each patch its own coordinate grid. A point at the cut belongs to both sides. The transition tells us how to describe the same tangent vector or tensor in the second grid.

## A worked crossing

Run [stitched.tsr](https://github.com/nemonesciat/TensorScript/blob/main/examples/stitched.tsr) with `node src/cli.mjs geometry examples/stitched.tsr`. The coordinate change is $r=2(u-1)$ and $s=u-1-v$. Its derivative is

$$
J=\begin{pmatrix}2&0\\1&-1\end{pmatrix}.
$$

The columns show where the old basis vectors go. For $x=(1,2)$ and the covector $a=(3,4)$, the transformed components are $(2,-1)$ and $(3.5,-4)$. Multiplying both by J would give the wrong measurement. Instead

$$
(J^{-\mathsf T}a)^{\mathsf T}(Jx)=a^{\mathsf T}x=11.
$$

The determinant is negative. One axis reverses, while the measured quantity is unchanged. Check the nodes before and after in the example.

## More slots

[reframe](Frames.md#reframe) applies one matrix per slot. For a mixed tensor the result is $U=JTJ^{-1}$, or in indices

$$
U^i{}_j=J^i{}_k T^k{}_\ell (J^{-1})^\ell{}_j .
$$

The trace is unchanged. A two-covariant tensor becomes $J^{-\mathsf T}gJ^{-1}$. Equivalently $g_A=J^\mathsf{T}g_BJ$. The example uses [pullback](Frames.md#pullback) to check the latter. [unframe](Frames.md#unframe) applies the inverse transformation with the same evaluated map. Reversing a nonlinear chart at another point requires a fresh derivative there.

## The studio model

In [Tensor Space](https://nemonesciat.github.io/Tensor-Space/seams-061.html#seams) each patch is a unit interval times a transverse interval. Write $x$ for local distance along the strip and $t$ for transverse distance. The chart is $u=kx,\ v=o t+b x$ with positive scale $k$, shear $b$ and sign $o=\pm1$. Adjacent edges identify $(1,t)$ with $(0,t)$. Extend the affine formulas a little beyond the join to compute the derivative. The metric in these coordinates is

$$
g=\begin{pmatrix}(1+b^2)/k^2&-b/k\\-b/k&1\end{pmatrix}.
$$

The embedding bends a unit-speed centerline while keeping the transverse direction fixed. This preserves the intrinsic flat metric. The two sides share the same tangent plane at the join, though their second derivatives can differ. Constant components in the unfolded strip give parallel transport in this model.

## Evidence and exports

The program checks sampled metric agreement, pairing and reversibility. Small floating-point residuals support these examples. They do not certify a smooth atlas, establish global topology or compute holonomy on an arbitrary curved manifold. A coordinate change at one point alone gives no rule for moving between different points.

Use the frame program for the full intrinsic calculation. The schematic uses typed sheets for the mixed tensor and Jacobians. The index equation describes the selected transition. Save the Tensor Space project to retain the visual assembly.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.31.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
