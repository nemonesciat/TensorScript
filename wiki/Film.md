# The soap film experiment

A circular wire bounds a flat disk. Push the middle upward, then downward. Which measurements follow the film and which follow the wire?

```tsr
chart Cartesian(x,y,z)
alpha = form1(-y,x+x*z,0)
beta = d(alpha)
expected = form2(2+z,0,-x)
assert beta = expected
surface alpha beta (disk,16,1; u; v; 1-u^2-v^2; 0)
```

The assertion checks the exterior derivative coefficient by coefficient. The two integrations use numerical samples.

Run `node src/cli.mjs run examples/film.tsr`. The [program](https://github.com/nemonesciat/TensorScript/blob/main/examples/film.tsr) uses an imposed shape. A physical soap film would relax toward a minimal surface under appropriate conditions.

## A calculation by hand

Let $X(u,v)=(u,v,h(1-u^2-v^2))$ on the unit disk. The rim always lies in the plane $z=0$. Along the positively oriented rim the form $\alpha=-y\,dx+x(1+z)\,dy$ reduces to $d\theta$ in the angle parameter. Its circulation is $2\pi$.

Differentiating gives $d\alpha=(2+z)\,dx\wedge dy-x\,dy\wedge dz$. Pulling this back gives a coefficient $2+h(1-3u^2-v^2)$ in front of $du\wedge dv$. The integral of each squared coordinate over the disk is $\pi/4$, so the entire term proportional to $h$ integrates to zero. The Euclidean area density is $\sqrt{1+4h^2(u^2+v^2)}$. For $h=1$ the area is $\pi(5\sqrt{5}-1)/6$.

Change the third coordinate to `0`, then `-(1-u^2-v^2)`. At 16 subdivisions the dome gives a flux near 6.28932. Doubling resolution quarters its discrepancy from the circulation. A numerical gap measures disagreement between the quadratures. The cancellation above explains the exact equality.

## Surface syntax

[Surface comparison](Charts.md#surface) accepts a three-axis chart, a polynomial one-form and its directly computed exterior derivative. Use disk of radius one or square $[-1,1]^2$, subdivisions 2–32 and orientation 1 or −1 written as ASCII. Then supply three coordinate expressions in u,v and one log scale σ in the ambient chart coordinates, separated by semicolons. Each expression has up to 200 characters. Jet arithmetic includes decimals, explicit products, division, integer powers, sin, cos, exp and pi.

The ambient metric is $e^{2\sigma} I$. The induced metric $g$ is the scaled Gram matrix of the two tangent columns. Try `0.4*x` for the last expression. This changes $D=\sqrt{\det g}$ and the signed flux per metric area without changing the integrals of the fixed forms. Orientation reversal negates both integrals and preserves area.

## Inspecting one point

After compileFields, call `filmSampler(program)(u,v)` on the live program. The sample contains the position, row-major metric, area density D, pulled one-form (p,q), its oriented Hodge dual, signed two-form coefficient and signed flux per area. Writing E,F,G for the metric entries and s for orientation, the dual has components $s(Fp-Eq,Gp-Fq)/D$. Applying the same dual twice negates a one-form. This is a surface operation. The polynomial chart star still uses its own Euclidean metric.

The disk uses n radial intervals and 4n angles with the polar Jacobian. The square uses n intervals per axis. Both use midpoint samples on the boundary and interior. Self-overlap counts with multiplicity. Check regularity yourself between samples. Undefined expressions and ill-conditioned metrics at evaluated points are rejected.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.33.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
