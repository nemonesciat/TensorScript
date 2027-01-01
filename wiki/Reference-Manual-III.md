# TensorScript reference manual, Volume III

**Geometry and the cost of information · Opening chapters**

A sensor can count the points returned to their starting positions after four steps of a permutation. Its answer might be 0 or 8. A receiver interested only in the sign of the permutation may need just one bit. Can the sensor discard the rest without risking a wrong answer? How many times must the receiver ask before it pays to teach the sensor the rule?

[Volume I](https://github.com/nemonesciat/TensorScript/blob/main/MANUAL.md) counted scalar operations. [Volume II](https://github.com/nemonesciat/TensorScript/blob/main/MANUAL-II.md) specified when a result survives translation. Here we give a cost to the location and representation of an answer. The three commands in these chapters accept JSON files with Node 24. They extend the CLI and TypeScript library. They introduce no additional syntax in `.tsr` files.

## 1. Placing a tensor calculation

### A two-site price

Attach the two indices of a nonzero matrix $M$ to sites $u$ and $v$ on a line. Use rational rank and natural logarithms. Define

$$
P(M,u,v)=|u-v|\log\operatorname{rank}_{\mathbb Q} M.
$$

Rank counts how many independent directions survive the map. If $M=AB$ factors through a space of dimension $s$, then its rank is at most $s$. A basis of the image gives a factorization attaining equality. The logarithm turns multiplicative rank into additive price when matrices are combined by tensor product across the same two sites. To see this, reduce each matrix by invertible basis changes to an identity block padded by zeros. Their tensor product has one independent coordinate for every pair of surviving coordinates.

A rank-one link has price zero. It can still take time and storage to evaluate. The price measures a specific mathematical resource. A zero matrix lies outside this logarithmic model. The implementation rejects it.

The two-site rule draws on the opening sections of [The arithmetic tensor curve I](https://github.com/openai/math/blob/main/preprints/The-arithmetic-tensor-curve-December-30-2026/I/paper.pdf). What follows is a finite placement problem that we define here. Summing independent links does not establish the price of an arbitrary multisite tensor.

### A movable hub

Run `node src/cli.mjs tensor-price examples/hub.json`. Each terminal has an integer `site` and a rectangular `matrix` of decimal integer strings. The list `sites` specifies allowed hub positions. For hub $x$, terminal sites $s_i$ and ranks $r_i$, minimize

$$
C(x)=\sum_i |x-s_i|\log r_i
=\log\left(\prod_i r_i^{|x-s_i|}\right).
$$

The product is an integer. TensorScript compares these integers exactly and returns all minimizers. The `nats` field is a floating approximation for display.

| Hub | Distances to sites 0, 2, 5 | Product for ranks 2, 1, 3 |
| ---: | --- | ---: |
| 0 | 0, 2, 5 | 243 |
| 2 | 2, 0, 3 | 108 |
| 5 | 5, 3, 0 | 32 |

An unweighted sum of distances favors site 2. Weighting by log rank favors 5. The middle terminal has rank one even though its matrix has four nonzero entries.

**Placement theorem.** On the continuous line any weighted median with weights $\log r_i$ minimizes this objective. Between consecutive terminals the slope is the weight strictly to the left minus the weight strictly to the right. This slope is nondecreasing. A minimum occurs wherever the left derivative is nonpositive and the right derivative nonnegative. This includes the whole line when every rank is one. The finite evaluator inspects the supplied sites, so it also handles restrictions on placement.

The implementation accepts 1–16 terminals and 1–32 distinct candidate sites with integer coordinates between −100 and 100. It inherits the integral matrix limits of Volume II. A shared intermediate or a different network topology requires a new objective.

## 2. Spectra of finite returns

### From cycles to observations

Let $P$ permute $n$ basis vectors. A list such as `[4,4]` records two disjoint cycles. If $c_d$ counts cycles of length $d$, a point returns after $k$ steps exactly when its cycle length divides $k$. Thus

$$
m_k=\operatorname{tr}(P^k)=\sum_{d\mid k}d c_d,\qquad
c_k=\frac{m_k-\sum_{d\mid k,\ d<k}d c_d}{k}.
$$

The second equation is triangular. Induction recovers every multiplicity from the first $n$ traces. This recovers a permutation up to relabeling. Its labeled wiring cannot be recovered from any number of traces alone.

A second translation gives the polynomial $D(t)=\det(I-tP)$. A single cycle of length $d$ contributes $1-t^d$. Taking the formal logarithmic derivative of the product gives

$$
D(t)=\prod_d(1-t^d)^{c_d},\qquad
-tD'(t)/D(t)=\sum_{k\ge 1}m_kt^k.
$$

For $D(t)=\sum a_kt^k$ this implies $a_0=1$ and $ka_k=-\sum_{j=1}^k m_ja_{k-j}$. The evaluator checks the product against this recurrence using exact integer division and reports coefficients in increasing degree. The recurrence uses integer traces before any modular projection. Division by $k$ can fail after reduction.

### Tensor transport

Run `node src/cli.mjs tensor-cycles examples/cycles.json`. For a cycle of length $a$ in `left` and one of length $b$ in `right`, the product returns after $\operatorname{lcm}(a,b)$ steps. Dividing the $ab$ points by this length gives $\gcd(a,b)$ cycles. Thus `[2,1]` paired with `[2]` yields `[2,2,2]`. The checker verifies $m_k(P\otimes Q)=m_k(P)m_k(Q)$ through the product dimension, at most 64.

### Prime-power observations

Run `node src/cli.mjs spectral-inquiry examples/pulse.json`. The goal is the parity bit $(n-\sum c_d)\bmod 2$, since each $d$-cycle uses $d-1$ transpositions. Even is 0. Odd is 1.

The first three traces of `[4,4]` and `[8]` are all zero. Their parity differs. The fourth traces are 8 and 0. Append 4 to `powers` and 1 to `distances`. Now every opposite-parity pair in the file can be separated. Add `"prime":2,"exponent":3` to the object and the collision returns. At exponent 4 it disappears again. These are residues of fixed-point counts. The evaluator retains exact candidate data and deliberately limits what can be observed. It constructs no global arithmetic curve.

This example is inspired by the inverse problem in [Paper IV, Theorem 1.3](https://github.com/openai/math/blob/main/preprints/The-arithmetic-tensor-curve-December-30-2026/IV/paper.pdf). That theorem concerns a different construction with prescribed markings and measurements of all orders. The finite argument here uses only the cycle formula.

## 3. Deciding what must travel

### Query contract

The hidden operator is one of the `cycles` rows. Query $j$ returns the trace at power $k_j$ or its residue. There is no prior distribution. With $a_j$ distinct answers over the initial panel, a fixed-width binary index needs $b_j=\lceil\log_2 a_j\rceil$ bits. Fewer bits give fewer codewords than answers. A shared ordered alphabet attains the bound. Slots in `observations` contain a known answer or `null`. Filtering candidates leaves the original encoding width unchanged.

We set the work price to $k_j$ and the communication price to $d_j b_j$ for supplied integer distance $d_j$. The sum is a model in which one step and one bit transported one unit have equal weight. It excludes shared powers, requests, codebook negotiation and planning time. The rank price of Chapter 1 and this digital price have different units.

### Optimal inquiry and obstruction

Write $S$ for the remaining rows and $S_{j,v}$ for those returning value $v$. If all rows agree on parity, return it at cost zero. An empty support indicates inconsistent observations. Otherwise two opposite labels with identical full rows prove impossibility. If no such pair exists, the minimum guaranteed additional cost is

$$
V(S)=\min_{j\text{ splitting } S}\left(k_j+d_j b_j+
\max_{v:S_{j,v}\ne\varnothing}V(S_{j,v})\right).
$$

Every useful first query partitions the support into smaller sets. Inductively, an adversary can force at least the most expensive child cost, and combining the optimal children attains it. A fixed plan instead minimizes the sum of prices of a subset separating every opposite-label pair. The implementation checks every subset. For an adaptive tree each surviving set is determined by a subset of observed columns and one row, so at most $N2^m$ nonempty supports occur for $N$ rows and $m$ columns.

On failure, `witness` gives two zero-based row indices. `singlePowerRepairs` lists each extra power through $n$ that separates **all** unresolved opposite-label pairs under the current projection. There can be a multi-query remedy even when this list is empty.

### A sufficient one-bit answer

Suppose the sensor may compute a lookup before sending its result. A function $f$ with $g(P)=f(m_k(P))$ on the support exists exactly when each trace class has constant goal $g$. Necessity follows by substitution. For sufficiency assign to each class its common goal. When both goals occur, a single bit is necessary and sufficient. The `oneBit` list contains these tables and their per-use prices. The ordinary plan still charges for full trace answers.

If the alphabet is already shared, one possible installation protocol sends one goal label per trace value. For $a$ values, distance $d$, width $b$ and $t$ independent uses of the same query, local decoding strictly saves communication when

$$
ad+td<tdb.
$$

For positive distance and $b>1$, this is $t>a/(b-1)$. The rule assumes a stable mapping from traces to goals. A new candidate can invalidate the mapping. Recheck every class before reuse. For example, adding the identity on eight points to a panel where trace 8 at power 4 means even is harmless. Adding `[4,2,1,1]` is also even, but `[4,1,1,1,1]` is odd and gives the same trace 8.

### Limits and replay

Use 1–32 candidates of common dimension 1–64, 1–8 distinct powers in 1–64, and one distance from 0 to 1000 per power. Optional primes run through 997 with exponent 1–5, default 1. The JSON report includes candidate spectra for auditing. An agent choosing a query has access to the candidate set and previous answers, never the identity of the hidden row.

Run `node --test tests/spectral.test.mjs` for the [executable checks](https://github.com/nemonesciat/TensorScript/blob/main/tests/spectral.test.mjs). [Experiment XXI](https://github.com/nemonesciat/TensorScript/wiki/Tensor-Experiment-XXI) compares Qwen with exact planning and tests the installation rule on a second panel set.

---

[Home](Home.md) · [Language index](Index.md) · [Imports](Library.md) · [Examples](Examples.md) · [CLI](Commands.md)

TensorScript 0.54.0-dev.0 · [Maintain this reference](https://github.com/nemonesciat/TensorScript/blob/main/CONTRIBUTING.md)
