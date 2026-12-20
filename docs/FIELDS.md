# Coordinate fields · 0.11

Start a .tsr file with a named chart on all of ℝ² or ℝ³. Axes are ordered Cartesian coordinates in a fixed Euclidean frame with standard orientation and dimensionless units. A name alone does not specify a coordinate transformation. Each following line defines a field or checks an equality. Use # for comments.

```
chart Cartesian(x,y,z)
alpha = form1(y*z, 2*x*z, 4*x*y)
beta = d(alpha)
omega = d(beta)
assert omega = zero
```

In increasing axis order the components of β are z, 3y and 2x. The coefficient of dx ∧ dy ∧ dz in dβ is ∂ₓ(2x) − ∂ᵧ(3y) + ∂𝓏(z) = 0. Change the assertion to `assert beta = zero`. It fails even though β vanishes at the origin. Checks compare every coefficient of each component across the entire chart.

## Operations

| Expression | Meaning |
| --- | --- |
| scalar(f), vector(...), matrix(...) | One, n or n² entries. Matrices are square, in row order. |
| form1(...), form2(...), form3(...) | Increasing index order, e.g. xy, xz, yz for a 2-form in three dimensions. Degree cannot exceed n. |
| partial(g,u) | Differentiate each component with respect to chart axis u. |
| grad(f), jacobian(F) | Scalar gradient and vector derivative matrix with entry ∂ⱼFᵢ. |
| div(F), curl(F) | Trace of the Jacobian and the oriented 3D curl. |
| d(a) | Exterior derivative on scalars and forms below top degree. |
| assert a = b | Compare like kinds, or write zero on the right. |

Use earlier field names for derivative inputs. Arithmetic inside constructors uses integer constants, coordinate names, parentheses, +, − (ASCII minus), explicit * and nonnegative literal powers with ^. Up to 128 statements, degree 32, 128 nonzero terms per polynomial and 128 digits per coefficient. Intermediate expansions and parsing also have limits.

## Try it

```
npm run tsr -- run examples/field-forms.tsr
npm run tsr -- check examples/field-metric.tsr
npm run tsr -- sample examples/field-flow.tsr D 2,3,4 0.1
```

The last example compares the symbolic derivative of x³ − y at x = 2 with a centered slope using x ± h. The first component gives 12 and approximately 12.01. Halving h quarters the truncation error here. Very small steps can amplify rounding. Samples use floating point even when evaluating an exact formula. Reported absolute discrepancies are observations, never certified error bounds.

The json command emits a tensorscript/fields/1 report. On import only source is authoritative. Keep files within 128 KiB for CLI interchange. This first dialect has no coordinate transitions, connection coefficients, physical units, general tensor variance, Lean export or interval guarantees.
