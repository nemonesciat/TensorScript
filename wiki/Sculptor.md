# Geometric surface sculptor

[Open the studio](https://nemonesciat.github.io/Tensor-Space/sculptor-065.html#sculptor) · [Example program](https://github.com/nemonesciat/TensorScript/blob/main/examples/sculpt.tsr)

## From a control net to a surface

[sculpt](Frames.md#sculpt) defines the metric of the graph $X(u,v)=(u,v,h(u,v))$ on the square $[-1,1]^2$. The 25 coefficients are weights in a polynomial expansion. They need not equal heights at grid points. List them by rows of increasing v, with u varying fastest. For the degree-four Bernstein polynomials $B_i$,

$$
h=(1-u^2)^3(1-v^2)^3\sum_{i,j=0}^4 c_{ij}B_i((u+1)/2)B_j((v+1)/2).
$$

The factor at the front keeps height, slope and Hessian zero on the boundary. The induced metric agrees with the Euclidean metric there through two derivatives. Use [along](Frames.md#along) and [stitch](Frames.md#stitch) with sculpted or painted [atlas tiles](Atlas.md). These joins identify intrinsic coordinates. They do not supply a global embedding of the assembled atlas.

## Two ways to measure curvature

Write $w=\sqrt{1+|\nabla h|^2}$. The first and second fundamental forms for the upward unit normal are

$$
g=I+\nabla h\nabla h^T,\qquad b=\operatorname{Hess}(h)/w.
$$

[height](Frames.md#height) gives h. [secondForm](Frames.md#secondform) gives b and [shapeOperator](Frames.md#shapeoperator) gives $S=g^{-1}b$. Its eigenvalues are principal curvatures. [meanCurvature](Frames.md#meancurvature) returns half its trace. Changing the normal reverses both signs.

[gaussian](Frames.md#gaussian) contracts the intrinsic Riemann tensor computed from the metric and its first two derivatives. Compare it with $\det S=(h_{uu}h_{vv}-h_{uv}^2)/w^4$. Both routes use analytic polynomial derivatives evaluated in floating point.

## A reproducible experiment

Run `node src/cli.mjs geometry examples/sculpt.tsr`. Setting every coefficient to 1/4 gives $H=-3/2$ and $K=9/4$ at the center. Negate all coefficients. Mean curvature changes sign and Gaussian curvature remains fixed. Set all coefficients to zero to recover the flat square.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.37.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
