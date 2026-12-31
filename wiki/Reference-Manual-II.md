# TensorScript reference manual, Volume II

**Numerical, arithmetic, geometric and proof extensions**

At radius 2 in the Euclidean plane, lowering a vector index in polar coordinates multiplies its angular component by 4. Which vector gives the covector $(0,2)$? Over the reals the answer is $(0,1/2)$. If we insist on integer coordinates there is no such vector. Modulo 2 every angular component works. Modulo 4 none works.

The same four matrix entries occur in each question. What must the language remember to keep the answers straight?

[Volume I](https://github.com/nemonesciat/TensorScript/blob/main/MANUAL.md) assigns an ordered list of slots to each tensor. Here we also specify the coefficients, where an expression is defined, and the evidence for each conclusion. We follow the example through a rational solve, an obstruction to integral lifting and the curvature calculation that produced the matrix.

[1. Judgments](#1-judgments) · [2. Rational maps](#2-rational-maps) · [3. Arithmetic](#3-arithmetic) · [4. Numerical observation](#4-numerical-observation) · [5. Geometry](#5-geometry) · [6. Proof](#6-proof) · [7. Composition](#7-composition)

## 1. Judgments

### Types and domains

Write $T_R(\tau)$ for an array with Volume I slot list $\tau$ and entries in a commutative ring $R$. A field of such arrays on a coordinate domain $U$ has type $U\to T_R(\tau)$. The empty list gives scalars. A map $V\to W$ has slots $(W^+,V^-)$. Its rows index outputs.

Use the following notation throughout this volume.

| Judgment | Meaning |
| --- | --- |
| $\Gamma\vdash_R e:\tau\mid D$ | Under declarations $\Gamma$, expression $e$ has slots $\tau$ wherever condition $D$ holds. |
| $\rho\Downarrow e=v$ | An admissible assignment $\rho$ evaluates $e$ to $v$ in the stated domain. |
| $H\vdash_C P$ | Checker or calculus $C$ establishes proposition $P$ under hypotheses $H$. |
| $S_h(e,a)=(v_h,s_h,\delta_h)$ | A sampling procedure at $a$ reports a value, an optional estimate by differences, and their componentwise discrepancy. |

These judgments are mathematical notation for the existing evaluators. Source files use the concrete forms below. Each evaluator has its own entry point. For instance, a `metricChart` file cannot be appended to a `domain Rat` program. Moving data between the two requires an explicit choice of point, coordinates and scalar domain.

**Definedness rule.** An operation inherits the intersection of its operands' domains and imposes its own preconditions. For scalar division the additional condition is $b\ne0$. For a square inverse over $R$ it is $\det A\in R^\times$, where $R^\times$ denotes the units. Over a field, every nonzero element is a unit. Over the integers only $1$ and $-1$ are units. A derived formula can admit a larger domain than the derivation. Record the original condition until an extension has been justified.

### Transport of a calculation

**Proposition 1.** Let $\phi:R\to S$ be a unital ring homomorphism. Apply it to every component of the inputs and constants of a Volume I polynomial calculation $E$. Then

$$
\phi(E_R(x))=E_S(\phi(x)).
$$

**Proof.** The statement holds at the leaves by construction. Reindexing commutes with entrywise application of $\phi$. Each output of a contraction is a finite sum of products, and $\phi$ preserves both operations, as well as subtraction. Induction along the computation graph proves the assertion.

Consequently a witnessed integer equation survives reduction modulo every positive modulus. Its converse fails even for scalars, since $4=0$ modulo 4. Division can travel through a change of coefficients only when the chosen denominator remains invertible. In particular there is no unital map from all of $\mathbb Q$ to $\mathbb F_2$. The equation $2(1/2)=1$ would give $0=1$.

## 2. Rational maps

Let $A=\operatorname{diag}(1,4)$ and $b=(0,2)^\mathsf T$. Give the input and output distinct names, even though both have dimension two. Later we identify the output coordinates with the dual basis. The program itself declares two spaces and makes no such identification.

```text
domain Rat
space V = 2
space W = 2
A : V -> W = matrix(1,0,0,4)
b : W = vector(0,2)
u : V = vector(0,1)
v = apply(A,u)
twice = add(b,b)
assert v = twice
x : V = vector(0,1/2)
y = apply(A,x)
assert y = b
```

Run `node src/cli.mjs linear examples/manual-rational.tsr A b` from the repository root with Node 24. The first assertion says $Au=2b$. The second supplies a solution $x$ of $Ax=b$. Existence follows by substitution. Uniqueness needs another argument.

### Row reduction as evidence

For $A$ of size $m\times n$ over $\mathbb Q$, let $E,F$ be $m\times m$ matrices with $EF=FE=I_m$ and let $B=EA$ be in reduced row echelon form. Then

$$
Ax=b\quad\Longleftrightarrow\quad Bx=Eb.
$$

Multiply by $E$ for the forward implication and $F$ for the converse. A zero row of $B$ opposite a nonzero entry of $Eb$ witnesses inconsistency. Otherwise each nonpivot variable is free. Setting all free variables to zero gives one solution $x_0$. Subtracting any two solutions gives a kernel vector, so the full solution set is $x_0+\ker A$.

Here $E=\operatorname{diag}(1,1/4)$, $F=A$ and $B=I_2$. Both columns pivot. The certificate reports rank two, nullity zero and the unique solution $(0,1/2)$. Fraction strings in the report represent exact rational numbers. A decimal approximation to the residual would give a different kind of evidence.

Use `linear-certificate` with the same arguments to obtain a JSON certificate. Save its output as `solve.json` and run `node src/cli.mjs replay-linear examples/manual-rational.tsr solve.json`. Replay checks the certificate against the source, including the solution and rank data. Section 6 describes the trust placed in this step.

## 3. Arithmetic

### The integral presentation

Remove the rational witness and retain its doubled equation.

```text
space V = 2
space W = 2
A : V -> W = matrix(1,0,0,4)
b : W = vector(0,2)
u : V = vector(0,1)
v = apply(A,u)
twice = add(b,b)
assert v = twice
```

Run `node src/cli.mjs module examples/manual-lattice.tsr A 2 3 b`. The arguments after the file select the map, prime $p$, exponent $k$ and target. The calculation has two parts. First it studies $A:\mathbb Z^n\to\mathbb Z^m$. Then it studies the induced map over $\mathbb Z/p^k\mathbb Z$.

For an integer matrix choose unimodular changes of basis $U,V$ with

$$
UAV=D=\operatorname{diag}(d_1,\ldots,d_s,0,\ldots),\qquad
0<d_1\mid d_2\mid\cdots\mid d_s.
$$

Here $s$ denotes rank and $D$ retains the rectangular shape. Unimodular means invertible over the integers. Set $y=Ub$ and $x=Vz$. In these coordinates the equation becomes $Dz=y$. Thus $d_i$ must divide $y_i$ for $i\le s$, and every remaining output coordinate must vanish. These conditions suffice by choosing $z_i=y_i/d_i$ on the nonzero diagonal and zero elsewhere.

The quotient of the output lattice by the image is

$$
\operatorname{coker} A \cong \mathbb Z^{m-s}\oplus
\bigoplus_{i=1}^s \mathbb Z/d_i\mathbb Z.
$$

Each output coordinate contributes its own quotient in the diagonal basis. In our example the only nontrivial summand is $\mathbb Z/4\mathbb Z$. The class of $b$ has order two. This explains how $2b$ can be in the image when $b$ is outside it.

### Prime powers and lifting

Put $q=p^k$ and $\ell_i=\min(k,v_p(d_i))$. The valuation $v_p(d)$ counts the factors of $p$ in a nonzero integer. Multiplication by $d_i$ modulo $q$ has the same image as multiplication by $p^{\ell_i}$, since the remaining prime-to-$p$ factor acts bijectively. Its kernel has $p^{\ell_i}$ elements. Counting the unused columns gives

$$
|\ker A_q|=p^{k(n-s)+\sum_i\ell_i},\qquad
|\operatorname{im} A_q|=p^{ks-\sum_i\ell_i}.
$$

The exponents sum to $kn$, as every nonempty fibre is a translate of the kernel. For solvability replace each divisibility test by $p^{\ell_i}\mid y_i$ and each remaining row test by $q\mid y_i$.

| Modulus | Kernel size | Image size | Solutions for $b$ |
| --- | ---: | ---: | --- |
| 2 | 2 | 2 | $(0,0)$ and $(0,1)$ |
| 4 | 4 | 4 | None |
| 8 | 4 | 16 | None |
| 3 | 1 | 9 | $(0,2)$ |

Modulo 8 the report supplies the row $w=(0,1)$ and divisor 4. Every entry of $wA$ is divisible by 4, while $wb=2$ has residue 2. This short obstruction can be checked without repeating the normal form computation. Modulo 3 a solution exists even though `probe.integral` is false.

**Proposition 2.** An integral solution exists exactly when solutions exist modulo every prime power. Reduction proves necessity. If a diagonal divisibility test fails, choose a prime with $v_p(y_i)<v_p(d_i)$ and take $k=v_p(y_i)+1$. If a remaining row has nonzero $y_i$, take a power of 2 larger than its absolute value. Either choice exhibits a failed local test. This proof uses linearity and the integral presentation. A sample of successful primes without a coverage argument gives no such guarantee.

The `module` evaluator accepts matrices of up to 12 rows and 12 columns, integer entries of up to 24 digits, primes through one million and exponents 1 through 32. The scalar operations `ord` and `primePart` have a separate interface restricted to nonzero integer inputs and primes 2, 3, 5 and 7. Neither interface implements a general language of schemes.

## 4. Numerical observation

### Two evaluations of a derivative

Take the polynomial field in `examples/field-hessian.tsr`.

```tsr
chart Cartesian(x,y,z)
f = scalar(x^3+x*y+z^2)
G = grad(f)
H = hessian(f)
L = laplacian(f)
D = div(G)
A = jacobian(G)
C = curl(G)
assert H = A
assert L = D
assert C = zero
```

The `chart` dialect uses two or three coordinate variables. In this Cartesian example, for a monomial $x^\alpha$ the rule for $\partial_i$ returns zero when $\alpha_i=0$ and $\alpha_i x^{\alpha-e_i}$ otherwise. Extend by linearity to each component. Consequently

$$
G=(3x^2+y,x,2z),\qquad
H=\begin{pmatrix}6x&1&0\\1&0&0\\0&0&2\end{pmatrix},
\qquad L=6x+2.
$$

Mixed partials commute by the monomial rule. The curl of this gradient is zero and the trace of the Hessian is the divergence of the gradient. The three assertions compare polynomial coefficients. A single unequal coefficient suffices to reject an identity in this representation.

Now run `node src/cli.mjs sample examples/field-hessian.tsr G 2,0,0 0.5`. The sampler evaluates the compiled derivative polynomial at the point and separately estimates it using nearby values of the original scalar. Both computations use floating-point numbers here.

For an axis $i$ write $f_\pm=f(a\pm he_i)$. The first and pure second differences are

$$
D_i^h f=\frac{f_+-f_-}{2h},\qquad
D_{ii}^h f=\frac{f_+-2f(a)+f_-}{h^2}.
$$

For distinct axes take the signed sum of the four corners $f(a+\sigma he_i+\tau he_j)$ with weights $\sigma\tau$ for $\sigma,\tau\in\{-1,1\}$ and divide by $4h^2$. A derivative plan combines these stencils with the signs and components of the operator.

### What an error measures

The fields `values`, `slopes` and `errors` correspond to $v_h,s_h,\delta_h$ with $\delta_{h,i}=|v_{h,i}-s_{h,i}|$. Only operators with a difference plan supply the latter two. The discrepancy measures agreement between two calculations. Neither operand comes with a certified rounding interval.

For the cubic term, expanding $(x+h)^3-(x-h)^3$ gives $6x^2h+2h^3$. Hence $D_x^h f=3x^2+y+h^2$ in exact arithmetic. At $(2,0,0)$ the following steps are exactly representable in binary.

| Step | Compiled first component | Difference estimate | Discrepancy |
| ---: | ---: | ---: | ---: |
| 1 | 12 | 13 | 1 |
| 0.5 | 12 | 12.25 | 0.25 |
| 0.25 | 12 | 12.0625 | 0.0625 |

Halving the step quarters the discrepancy here. For a general smooth function the centered first difference has error bounded in exact arithmetic by $h^2\sup|\partial_i^3 f|/6$ along the segment, by Taylor expansion with remainder. In floating point a perturbation of size at most $\epsilon$ in each endpoint value can contribute up to $\epsilon/h$ before accounting for arithmetic rounding. A smaller step can therefore worsen an estimate. The sampler rejects nonpositive or nonfinite steps, collapsed offsets and nonfinite results.

## 5. Geometry

### A chart and its regular locus

Use `node src/cli.mjs metric examples/manual-polar.tsr`.

```tsr
metricChart Polar(r,t)
g = metric(Polar; 1,0,0,r^2)
G = einstein(g)
prove divergence(G) = zero
```

A `metricChart` program declares two to four coordinates, a symmetric polynomial matrix in row-major order, a choice of `einstein(g)` or `ricci(g)` and a divergence goal. Write $U_g=\{a:\det g(a)\ne0\}$ over the reals. The algebraic evaluator works with rational functions there. A geometric interpretation may restrict the domain further. Polar coordinates usually take $r>0$ and restrict the angular range to obtain a single chart.

In the coordinate frame, lowering a vector gives $(v^\flat)_i=g_{ij}v^j$. Raising a covector gives $(w^\sharp)^i=g^{ij}w_j$, where $(g^{ij})=g^{-1}$. Repeated upper and lower indices in this chapter are summed. Here

$$
g=\operatorname{diag}(1,r^2),\qquad
g^{-1}=\operatorname{diag}(1,r^{-2}).
$$

At $(2,0)$ the map $\flat$ is precisely the matrix $A$ of Chapter 2. Its domain is the tangent space and its codomain the dual. Choosing the coordinate basis and its dual also specifies the lattices used in Chapter 3. Changing to a nonintegral frame can change those lattices. The arithmetic obstruction belongs to that choice.

### Connection and curvature

Use the torsion-free metric connection with coefficients

$$
\Gamma^a_{ij}=\tfrac12 g^{ab}
(\partial_i g_{bj}+\partial_j g_{bi}-\partial_b g_{ij}).
$$

Only $\partial_r g_{tt}=2r$ contributes. Thus $\Gamma^r_{tt}=-r$ and $\Gamma^t_{rt}=\Gamma^t_{tr}=1/r$ are the nonzero coefficients. For example, $\nabla_r g_{tt}=2r-2(1/r)r^2=0$. Connection coefficients depend on the coordinate frame and do not themselves transform as a tensor under general coordinate changes.

Fix the curvature convention by

$$
R^a{}_{bij}=\partial_i\Gamma^a_{jb}-\partial_j\Gamma^a_{ib}
+\Gamma^a_{ik}\Gamma^k_{jb}-\Gamma^a_{jk}\Gamma^k_{ib}.
$$

In $R^r{}_{trt}$ the derivative contributes $-1$ and the final product contributes $-(-r)(1/r)=1$. The component vanishes. The evaluator finds all components zero. A varying metric matrix and nonzero connection coefficients are compatible with flat geometry.

Define $\operatorname{Ric}_{bj}=R^a{}_{baj}$, $S=g^{bj}\operatorname{Ric}_{bj}$ and $G_{ij}=\operatorname{Ric}_{ij}-Sg_{ij}/2$. For the selected tensor $T$, raise its first index and compute

$$
\nabla_i T^i{}_j=\partial_i T^i{}_j+
\Gamma^i_{ik}T^k{}_j-\Gamma^k_{ij}T^i{}_k.
$$

The report distinguishes three tests.

| Flag | Vanishing expression |
| --- | --- |
| `compatible` | $\nabla_k g_{ij}$ |
| `contracted` | $\nabla_i\operatorname{Ric}^i{}_j-\partial_j S/2$ |
| `closed` | $\nabla_i T^i{}_j$ for the selected target |

Metric compatibility and the contracted identity imply zero divergence for $G$. For the Ricci target they instead give half the scalar curvature gradient. Zero Einstein divergence alone cannot certify flatness. Inspect the Riemann components for that claim.

### Specialization and differentiation

The implementation clears denominators using powers of $2\det g$ and compares polynomial numerators. It rejects an identically singular metric. The optional point argument of `metricGeometry` accepts integer coordinates from −100 to 100 and rejects singular points. At $r=0$ even an identically zero curvature numerator cannot make the inverse metric defined.

**Order matters.** Evaluating the metric at $r=2$ and treating the resulting matrix as a constant field gives zero connection coefficients. Computing the connection first and evaluating it at $r=2$ gives $\Gamma^r_{tt}=-2$. A point value forgets the first derivatives. In contrast, inversion and evaluation commute at a regular point by the adjugate formula. This distinction determines what data an intermediate representation must retain.

## 6. Proof

### What is quantified?

A claim needs a domain of variation. In `assert forall` and `assert exists` over free tensor indices, the quantified objects are coordinate tuples. A universal component check on one matrix ranges over that matrix's entries. To quantify over its values requires a separate argument.

| Method | Objects allowed to vary | Evidence |
| --- | --- | --- |
| Concrete equality | Coordinates of the given arrays | Every compared pair agrees |
| Component algebra | Input entries at fixed dimensions | Each residual polynomial normalizes to zero |
| Formal map expansion | Composable interpretations of typed map symbols | Coefficients of each ordered composition word cancel |
| Rational linear replay | Solutions for a fixed system | Invertible row transformation and checked solution data |
| Named theory | Interpretations satisfying the premises | Derivation within the theory's rules |
| Numerical sampling | Selected points and steps | A record of computed values and discrepancies |

For formal maps a word $AB$ denotes $A\circ B$. Expansion of $A(B+C)$ and $AB+AC$ gives the same two words with identical coefficients. An empty word acts as the identity on its specified space. Reordering $AB$ to $BA$ would require additional evidence even when both are endomorphisms. A nonzero formal residual can still vanish in a particular representation. For example, scalar endomorphisms over the rationals commute.

### Conditional derivation

The following excerpt from `examples/audit.theory` uses a two-index object and a symmetry premise.

```tsr
  object g : [I I]
  axiom swap(i:I,j:I) : g[i,j] = g[j,i]
  lemma bridge(i:I,j:I) : g[i,j] = g[j,i]
    use swap(i,j)
    sum
  theorem echo(p:I,q:I) : g[q,p] = g[p,q]
    use -bridge(p,q)
    sum
```

Read an equality $L=R$ as the residual $L-R$. In a `sum` derivation, instantiate each cited equality at the indicated indices and add the signed residuals. If their normalized sum equals the goal residual, vanishing of all cited residuals entails the goal. This uses additive cancellation and preserves the order of multiplicative factors.

Run `node src/cli.mjs theory-deps examples/audit.theory Audit.echo`. The trace passes through `Audit.swap` and `Audit.bridge`. The negative citation reverses the equality. The conclusion restates the premise after renaming indices. Calling the last step a theorem does not establish symmetry for arbitrary matrices.

Compare `Audit.cancel`. It cites the same premise with opposite signs. The dependency report retains the citation, while `audit.withoutCitations` records that normalization alone suffices. Dependencies describe the submitted derivation. Proving a premise indispensable would require ruling out alternative derivations, for instance by exhibiting a model of the remaining assumptions in which the goal fails.

### Replay and trust

A `.proof` canvas connects explicitly supplied facts and rules by matching proposition labels to input ports. A successful trace establishes reachability of the goal by those rules. The mathematical truth of a supplied implication remains an obligation. In contrast, `replay-linear` checks specific rational equations. Altering the solution in the certificate from Chapter 2 to $(0,1)$ makes replay fail because $A(0,1)^\mathsf T=(0,4)^\mathsf T$.

A Lean export is another program. To claim kernel-checked evidence, check the generated file in the required environment, inspect the statement and its assumptions, and verify the correspondence to the intended source claim. The tests accompanying this volume exercise TensorScript's own checkers. They do not supply a Lean formalization of this manual.

## 7. Composition

### A rule for carrying evidence

Suppose one stage establishes $P(x)$ under $H$ and the next needs $Q(y)$ under $K$. To connect them through a translation $y=F(x)$, prove on the original domain that

$$
H(x)\land P(x)\ \Longrightarrow\ K(F(x))\land Q(F(x)).
$$

Here $Q$ is the input fact required by the second stage. Also establish definedness of $F$. The implication and the first result then supply the next stage's premises by modus ponens. This is a specification for composing results across evaluators. TensorScript currently leaves some of these translations to the caller.

For our example the chart evaluator supplies $g(2,0)$. The tests compare its four entries with the integer program and the rational program in the same basis. The integral equation $Au=2b$ transports to $\mathbb Q$, where 2 is a unit. Division yields a solution there. Transport to $\mathbb F_2$ instead gives $Au=0$. Cancelling 2 at this stage would erase exactly the obstruction found in Chapter 3.

### What to retain

| Later question | Sufficient data in this example | Information lost by keeping less |
| --- | --- | --- |
| Lower a vector at one point | Matrix, point and ordered bases | Dimensions alone cannot identify the dual basis |
| Recover the connection | Metric value and first derivatives at a regular point | The point matrix forgets variation |
| Compute curvature | Metric and derivatives through order two at a regular point | First derivatives alone omit derivatives of the connection |
| Count local solutions for a solvable target | Dimensions, Smith factors, prime and exponent | Field rank misses higher powers |
| Decide which targets lift | Include the left basis transformation and target | Invariant factors alone omit the position of the image |
| Audit an implication | Statement, premises, rules and derivation | A success flag omits the hypotheses |

For example, exchanging the two rows of $A$ preserves its Smith factors but puts $b=(0,2)^\mathsf T$ in the integral image. A compact representation is adequate only relative to the questions it must still answer.

### Reproduction

Run `node --test tests/manual-extensions.test.mjs` from the repository root. The [test file](https://github.com/nemonesciat/TensorScript/blob/main/tests/manual-extensions.test.mjs) links the examples across evaluators, enumerates small residue spaces independently and checks rejected inputs. The [language reference](https://github.com/nemonesciat/TensorScript/blob/main/LANGUAGE.md) covers additional source forms. The [command index](https://github.com/nemonesciat/TensorScript/wiki/Commands) lists the entry points.

| Semantics | Implementation |
| --- | --- |
| Rational certificates | [Linear replay](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/linear-certificate.ts) |
| Integral and local presentations | [Arithmetic](https://github.com/nemonesciat/TensorScript/blob/main/src/arithmetic.ts) |
| Polynomial differentiation and sampling | [Field calculus](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/calculus.ts) |
| Regular loci and curvature | [Metric charts](https://github.com/nemonesciat/TensorScript/blob/main/src/fields/metric-chart.ts) |
| Premise tracking | [Theories](https://github.com/nemonesciat/TensorScript/blob/main/src/proofs/theories.ts) |

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
