# A tensor around a Möbius strip

Run [mobius.tsr](https://github.com/nemonesciat/TensorScript/blob/main/examples/mobius.tsr) with `node src/cli.mjs geometry examples/mobius.tsr`. Compare P, H and Htwo. [Explore the loop](https://nemonesciat.github.io/Tensor-Space/loops-062.html#holonomy) in Tensor Space.

## Two operations

[transport](Frames.md#transport) moves a basis along a specified path using the Levi-Civita connection. [holonomy](Frames.md#holonomy) also identifies the final tangent space with the starting one. Use [reframe](Frames.md#reframe) with the resulting map to move tensor components. This is active transport. The same slot rules also describe passive coordinate changes in the [seam workshop](Seams.md).

The implementation follows $u=u_0+s$ with the second coordinate fixed. The columns of P solve

$$
\frac{dP^i{}_j}{ds}=-\Gamma^i{}_{u k}P^k{}_j,\qquad P(0)=I.
$$

For a period L and a supplied transverse sign ε, the seam is $(u,v)\mapsto(u-L,\varepsilon v)$. Its derivative is $D=\operatorname{diag}(1,\varepsilon)$. The return map is $H=DP(L)$. After n circuits it is $H^n$. The sign is topological input. The metric alone cannot tell a cylinder from a locally identical flat Möbius band.

## A half twist

The displayed band has position

$$
X(u,v)=((1+v\cos(u/2))\cos u,(1+v\cos(u/2))\sin u,v\sin(u/2)).
$$

At a full turn $X(2\pi,v)=X(0,-v)$. The metric has diagonal entries $(1+v\cos(u/2))^2+v^2/4$ and 1. Along $v=0$ the coordinate frame is orthonormal. The transport equation reduces to rotation at rate $\cos(u/2)$, giving angle $2\sin(u/2)$. Halfway the angle is two radians. At the end P is the identity and the seam reflects the transverse axis.

For a mixed tensor the action is

$$
HTH^{-1}=\begin{pmatrix}a&-b\\-c&d\end{pmatrix},
\qquad T=\begin{pmatrix}a&b\\c&d\end{pmatrix}.
$$

A diagonal tensor is unchanged even after one lap. A component with an odd number of transverse indices reverses sign. Two laps restore every tensor for this centerline experiment.

## Closed surfaces and controls

The cylinder and Möbius band have boundaries. Their paths are closed. The sphere and torus are compact surfaces without boundary. On a unit sphere at latitude v the metric is $\operatorname{diag}(\cos^2 v,1)$. In the orthonormal east and north basis the angle is $-2\pi\sin v$ modulo a full turn. A torus of revolution with radii R and r has metric $\operatorname{diag}((R+r\cos v)^2,r^2)$ and the same angle formula for fixed meridional angle v. The two surfaces have different curvature distributions. Equality of one return angle cannot determine a surface.

## Scope and evidence

Fourth-order Runge–Kutta samples the metric and its connection. The evaluator requires a positive definite two-dimensional metric at its samples. A reflected join requires v = 0. Values, first derivatives and second derivatives of the metric are checked at the identified endpoints with a relative and absolute tolerance of 10⁻⁸. The step budget is 4096 per program. Excessive sampled metric drift is rejected. Compare resolutions for accuracy. These local checks cannot establish smooth gluing throughout an overlap, path closure in an unknown embedding or an error bound. Arbitrary paths and general seam maps remain outside this operation.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.31.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
