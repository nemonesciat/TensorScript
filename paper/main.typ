#import "design.typ": *
#show: mast

#v(12pt)
#text(size:49pt,weight:"bold")[Tensor#text(fill:teal)[Script]]
#v(5pt)
#text(size:21pt)[From indexed expressions to inspectable evidence]

#tag[FOURTH EDITION    /    NEMONESCIAT]
#v(16pt)
#plates((
 [#tile((1,0,1,0),side:44pt) #v(7pt) $Q P$],
 [#tile((1,1,0,0),side:44pt) #v(7pt) $P Q$],
 [#tile((0,-1,1,0),side:44pt) #v(7pt) $Q P - P Q$],
))
#text(size:10.5pt,fill:muted)[*Figure 1.* Two projections, two orders. Both products have the same norm. Their difference records exactly where the order matters. See page 9.]

== Abstract
What can we conclude when two tensor calculations give the same result? A single component, a complete array and a formal identity answer different questions. TensorScript makes those distinctions explicit through typed indices, executable examples and a small collection of checking procedures. Tensor Space lets the reader vary the data and follow each calculation visually.

This edition develops one method throughout. State the domain, write the operation, inspect a component and identify the evidence for the claim. We apply it to curvature, the Jacobi identity, differential forms and the arithmetic cost of composition. We then use a shared mathematical graph to explore why a coupled field expression has zero trace in four dimensions.

#note("Reading paths")[For the language, start on page 2. For an interactive experiment, turn to pages 8–9. For symbolic tensors, see pages 13–16. #link(app)[Open Tensor Space ↗]]

#chapter("Semantics","What does an index commit us to?")
Let $V$ and $W$ be finite free integer modules with chosen bases. A map $A:V arrow.r W$ sends each basis vector of $V$ to a vector in $W$. Rows index outputs and columns index inputs. For $x in V$,
$ y^i = A^i_j x^j = sum_(j=1)^n A^i_j x^j , quad n = op("rank")(V). $
The free index $i$ labels the result. The repeated index $j$ pairs a slot of $V^*$ with one of $V$. Equal dimensions alone do not authorize a contraction between two differently named spaces.

#block(fill:mist,width:100%,inset:14pt)[
#align(center)[$ x in V quad arrow.r.long^(A) quad y in W quad arrow.r.long^(f) quad f(y) in ZZ $]
#align(center)[#tag[INPUT] #h(28pt) #tag[LINEAR MAP] #h(28pt) #tag[SCALAR READOUT]]
]
== Reading the language
#table(columns:(1fr,1.2fr,2fr),stroke:(bottom:.4pt+rgb("#ccdadd")),inset:7pt,
 [*Mathematics*],[*Source*],[*Meaning*],
 [$V^*$],[#raw("V*")],[Integer-valued linear forms on $V$],
 [$A^i_j$],[#raw("A[^i,_j]")],[Ordered upper and lower slots],
 [$f_j A^j_i$],[#raw("f[_j] A[^j,_i] -> _i")],[Sum over $j$ and retain $i$],
 [$T_(i j)$],[#raw("[V* V*]")],[Two covariant slots on $V$],
)
In an indexed product, the output list specifies which free indices survive and in what order. Moving a wire on the page leaves the calculation unchanged. Permuting the output list can change the tensor.

== A quantifier changes the claim
In #link(repo+"examples/logic.swap.tsr")[the swap experiment], $T=mat(1,2;3,4)$ agrees with its transpose on the diagonal. An existential check succeeds. A universal check fails at $(1,2)$ since $2 != 3$. Both checks concern one finite array.

#note("Scope")[The named integer language supports dimensions 1 through 8. Its general tensor literals are row-major, with the last coordinate varying fastest. The polynomial charts on pages 6–7 use a separate syntax.]

#chapter("Contraction","From curvature to Ricci")
In a Euclidean orthonormal frame of dimension $n$, consider the unit constant-curvature model
$ R^i_(j k l) = delta^i_k g_(j l) - delta^i_l g_(j k). $
The Ricci contraction identifies the first and third indices. Both occurrences of $i$ must be summed. The second term selects precisely one value of $i$.
$ op("Ric")_(j l) &= sum_(i=1)^n R^i_(j i l) \
 &= n g_(j l) - g_(j l) = (n-1)g_(j l). $
#code("ricci.tsr")
== Follow one entry
In dimension two, the first diagonal entry is $R^1_(1 1 1)+R^2_(1 2 1)=0+1$. The equality in the script checks all four entries. The final line would cease to be the correct general statement in dimension three, even with resized inputs.

#note("Conventions")[This note contracts slots one and three with the sign convention in the displayed definition. The integer calculation uses the component array at one point. It assumes no metric field away from that point.]


#chapter("Definitions","Why the dual reverses the arrows")
Suppose $A: U arrow.r V$, $B: V arrow.r W$ and $f in W^*$. Pulling the observation back through each map in reverse order gives the same answer as evaluating it after both maps have acted.
$ (B A)^* f = A^* (B^* f), quad ((B A)^* f)(x) = f(B(A x)). $
#block(fill:mist,inset:13pt,width:100%)[
#set math.equation(numbering:none)
$ U & arrow.r.long^A & V & arrow.r.long^B & W \
  U^* & arrow.l.long^(A^*) & V^* & arrow.l.long^(B^*) & W^* $
#align(center)[#tag[FIGURE 2    /    VECTORS FORWARD, OBSERVATIONS BACKWARD]]
]
#code("dual-composition.tsr",from:1,to:13)
The parameters $X,Y,Z$ stand for named spaces. The first call inside #raw("staged") returns an element of $Y^*$, exactly what the outer call needs. Although $U$ and $W$ have equal dimension, substituting a covector on $U$ for one on $W$ would change the type.

== A component trace
For the matrices above, $f B = (2,3,-3)$ and $f B A = (-1,0)$. With $x=(3,4)^top$ the answer is $-3$. On the other path $A x=(3,4,7)^top$ and $B A x=(11,25)^top$, giving $2 dot 11-25=-3$.

#note("General argument")[The defining equation $(A^* g)(x)=g(A x)$ applied twice proves the identity for every $x$. The two assertions at the end of the linked file check the concrete values.]

#chapter("Symbolic algebra","Why the Jacobi triangle closes")
For endomorphisms of a common module, define $[A,B]=A B-B A$. Acting on a vector $p$, each of the three terms below gives a displacement. Following the arrows head to tail returns to the start whenever $J p=0$.
$ J=[A,[B,C]]+[B,[C,A]]+[C,[A,B]]. $
#code("symbolic-jacobi.tsr",from:2,to:11)
== Proof by ordered cancellation
Distribute each commutator. Associativity lets us drop parentheses in each product, but the order of its letters must stay fixed.
$ [A,[B,C]] &= A B C - A C B - B C A + C B A \
 [B,[C,A]] &= B C A - B A C - C A B + A C B \
 [C,[A,B]] &= C A B - C B A - A B C + B A C . $
Each of the six words appears once with each sign. Thus $J=0$. This argument holds for arbitrary inputs in an associative algebra. TensorScript's symbolic fragment records signed words and collects their integer coefficients.
#code("symbolic-jacobi.tsr",from:11)
#note("Independent verification")[#link(repo+"lean/jacobi.lean")[Lean declaration TensorScript.Jacobi.jacobi ↗] proves the pointwise identity for maps on an integer module that preserve subtraction. The theorem does not certify the parser or an edited script.]

#chapter("Differentiation","An exact derivative and a sampled slope")
A chart assigns an order to the coordinates. In the current field dialect, a chart covers all of $RR^2$ or $RR^3$ in a fixed Cartesian frame. A vector field is a tuple of integer polynomials. Its Jacobian records output components by row and differentiated coordinates by column.
#code("field-flow.tsr")
$ D F = mat(3 x^2,-1,0;1,2 y,0;z,0,x), quad nabla times F = mat(0;-z;2). $
For the first component at $x=2$, the derivative with respect to $x$ is 12. Holding $y,z$ fixed and taking a nonzero step $h$ gives
$ (F_1 (2+h,y,z)-F_1 (2-h,y,z))/(2h) = 12+h^2. $
== A prediction to test
#table(columns:(1fr,1.3fr,1.1fr),stroke:(bottom:.45pt+rgb("#bccdd4")),inset:7pt,
 [*Step* $h$],[*Centered slope*],[*Absolute error*],
 [$0.1$],[$12.01$],[$0.01$],
 [$0.05$],[$12.0025$],[$0.0025$],
 [$0.01$],[$12.0001$],[$0.0001$])
Halving the step quarters the truncation error for this polynomial. At very small steps, subtraction of nearly equal floating-point values can obscure the pattern. The table uses exact arithmetic for the displayed decimal inputs.
#note("Reproduce")[Run #raw("npm run tsr -- sample examples/field-flow.tsr D 2,3,4 0.1") from the TensorScript checkout. The reported discrepancies compare two floating-point evaluations. They are not certified error bounds.]

#chapter("Exterior calculus","Where did the three terms go?")
Let $alpha$ be a differential one-form on $RR^3$. For $i<j$, the coefficient of $dif x^i ∧ dif x^j$ in its exterior derivative is $partial_i alpha_j - partial_j alpha_i$. In the standard orientation choose
$ alpha = y z dif x + 2 x z dif y + 4 x y dif z. $
#code("field-forms.tsr")
== First derivative
The coefficients are ordered by the pairs $x y$, $x z$, $y z$. Subtraction in each pair gives
$ beta = dif alpha = z dif x ∧ dif y + 3y dif x ∧ dif z + 2x dif y ∧ dif z . $
#plates((
 [#tag[YZ TERM] #v(4pt) $+partial_x (2x)$ #v(3pt) *+2*],
 [#tag[XZ TERM] #v(4pt) $-partial_y (3y)$ #v(3pt) *−3*],
 [#tag[XY TERM] #v(4pt) $+partial_z z$ #v(3pt) *+1*],
))
== Second derivative
The middle term acquires a minus sign because $dif y$ crosses $dif x$. In the common orientation we find
$ dif beta = (2-3+1) dif x ∧ dif y ∧ dif z = 0 . $
In general each mixed partial occurs twice with opposite signs. For smooth coefficients the mixed partials commute, so the two contributions cancel.

#note("What the script establishes")[The check compares polynomial coefficients throughout this chart. Try replacing the assertion with #raw("assert beta = zero"). Although $beta$ vanishes at the origin, that assertion fails.]

#chapter("Dissection","One direction in one slot")
Fixing every index except the second turns a $2 times 3 times 2$ tensor into four columns of length three. A single direction $u$ defines two complementary projections on every column $x$.
$ d = u^top u, quad P x = (u u^top x)/d, quad Q x = x-P x, quad u != 0. $
For $u=(1,2,-1)^top$ and $x=(-5,-3,-1)^top$, the scalar product is $-10$ and the common denominator is 6. The first column splits as follows.
$ mat(-5;-3;-1) = 1/6 mat(-10;-20;10) + 1/6 mat(-20;2;-16). $
#code("dissect.tsr",from:5,to:14)
The source keeps integer numerators. Its two operators are $L=d P$ and $C=d Q$. Multiplication gives $L^2=d L$ and $L C=0$. The full file also checks that the two pieces reconstruct the scaled input.

== A direction that disappears
All four columns in this example are arithmetic progressions. The direction $(1,-2,1)^top$ annihilates each by the second-difference identity $a-2(a+b)+(a+2b)=0$. This explains the zero principal value without appealing to a numerical threshold.

#note("Try the experiment")[#link(app+"#dissection")[Open Dissect a tensor ↗] and select the second slot of R. Change the direction to $(1,-2,1)$. A projection on one slot can break a symmetry linking it to another.]

#chapter("History","When does the order matter?")
Consider the orthogonal projectors onto a coordinate axis and the diagonal in the Euclidean plane.
$ P=mat(1,0;0,0), quad Q=1/2 mat(1,1;1,1). $
== Different slots
A two-slot tensor in orthonormal coordinates is represented by a matrix $T$. Acting on its first index multiplies on the left. Acting on its second multiplies on the right by the transpose. Associativity gives the same result along either path.
#block(fill:mist,width:100%,inset:10pt)[
#set math.equation(numbering:none)
$ T & arrow.r.long^P & P T \
 arrow.b^(Q) & & arrow.b^(Q) \
 T Q^top & arrow.r.long^P & P T Q^top $
#align(center)[#tag[FIGURE 3    /    TWO INDEPENDENT SLOTS]]
]
== Same slot
Apply both maps on the left of $T=I_2$. Reversing the sequence changes the result, as the cover illustrates.
$ Q P-P Q=1/2 mat(0,-1;1,0), quad norm(Q P-P Q)_F = 1/sqrt(2). $
#code("projection-order.tsr",from:17)
The linked script checks the different-slot case. Each branch retains its own denominator. Cross multiplication makes the comparison exact even if one branch contains more projections.

#note("A witness")[#link(app+"#projectionOrder")[Open Projection order ↗]. Choose M, History, Same slot and Check exact. Entry $(1,2)$ differs by $-1/2$. One unequal component refutes equality. Agreement on one input alone cannot establish a universal law.]


#chapter("Arithmetic","What does composition cost?")
For a nonsingular matrix $M in op("Mat")_n (ZZ)$, the image $M ZZ^n$ is a sublattice of finite index. Fix a prime $p$. Its contribution to the index is measured by the exponent
$ c_p (M) := nu_p ([ZZ^n : M ZZ^n]) = nu_p (abs(det M)). $
To see the second equality, reduce $M$ to Smith normal form by unimodular row and column operations. These preserve the index and absolute determinant. For a diagonal matrix, both equal the product of the absolute diagonal entries.

== Proposition · additivity of prime exponents
For nonsingular $A,B in op("Mat")_n (ZZ)$ the determinant product law and unique factorization give
$ c_p (B A) &= nu_p (abs(det B) abs(det A)) \
 &= nu_p (abs(det B)) + nu_p (abs(det A)) \
 &= c_p (B) + c_p (A). $
#plates((
 [#cells(2,3) #v(38pt) $A = op("diag")(2,3)$ #v(4pt) #tag[6    /    (1, 1, 0)]],
 [#cells(5,2) #v(49pt) $B = op("diag")(5,2)$ #v(4pt) #tag[10    /    (1, 0, 1)]],
 [#cells(10,6) #v(5pt) $B A = op("diag")(10,6)$ #v(4pt) #tag[60    /    (2, 1, 1)]],
))
#text(size:10.4pt,fill:muted)[*Figure 4.* Each unit square represents one coset in a diagonal fundamental rectangle. The three exponents correspond to primes 2, 3 and 5. #link(repo+"examples/lattice-cost.tsr")[Run the lattice example ↗]]

== Counterexample · rank defect
Let $delta(M)=n-op("rank")_QQ (M)$. For $P=op("diag")(1,0)$, idempotence gives $delta(P^2)=1 != 2 delta(P)$. The rank defect is defined here, whereas the finite index cost excludes this singular map.

#note("Design consequence")[A proposed observable needs a domain and a composition law. The current arithmetic primitives support the primes 2, 3, 5 and 7. The proposition holds for every prime.]

#chapter("Proof maps","Which assumption does the work?")
Suppose an integer map $A$ encodes one tensor slot and $B$ recovers it, so $B A=I$. Let $P$ take values in a partially ordered set. Assume that applying either map cannot increase $P$ on the inputs in question. Does the encoding change the observed value?

#code("replication.bounds")
== A conditional argument
Apply the two inequalities in sequence. The left inverse identifies the two endpoints.
$ P(T) = P(B A T) <= P(A T) <= P(T). $
Antisymmetry forces $P(A T)=P(T)$. The checker takes the order relations as hypotheses. Establishing them for a proposed arithmetic observable is a separate obligation.

== Remove the recovery inequality
Without the backward inequality, assign the three measures the following values.
#plates((
 [#tag[INITIAL] #v(4pt) $P(T)=1$],
 [#tag[ENCODED] #v(4pt) $P(A T)=0$],
 [#tag[RESTORED] #v(4pt) $P(B A T)=1$],
))
The remaining constraints hold but the goal fails. This countermodel concerns the abstract order premises. It does not construct a tensor realizing those particular costs.

#note("Reproduce")[Run #raw("npm run tsr -- bounds examples/replication.bounds") and repeat with #raw("backward") appended. The second run deliberately returns a failing exit status. #link(repo+"docs/BOUNDS.md")[Proof map guide ↗]]

#chapter("Reproduction","How far does the evidence extend?")
#table(columns:(1.05fr,2.2fr),stroke:(bottom:.4pt+rgb("#bdced5")),inset:7pt,
 [*Procedure*],[*What it establishes*],
 [Probe or heatmap],[A numerical observation for the current input and frame.],
 [Integer assertion],[Equality of every component on the supplied data.],
 [Polynomial comparison],[Coefficient equality on the specified chart.],
 [Ordered expansion],[An identity using the supported associative and distributive rules.],
 [Order checker],[A consequence of stated premises, or a countermodel to that implication.],
 [Lean verification],[The elaborated declaration under its hypotheses and imports. No general compiler correctness theorem is claimed.])
== Rebuild the examples
Use Node.js 24 and the #link(repo+"README.md")[pinned TensorScript checkout]. The examples are read directly from that tree when building the paper.
#block(width:100%,fill:ink,inset:12pt,radius:5pt)[#text(fill:white)[#raw("npm ci\nnpm run verify\nnpm run tsr -- check examples/ricci.tsr\nnpm run tsr -- derive examples/symbolic-jacobi.tsr\nnpm run tsr -- run examples/field-forms.tsr\nnpm run tsr -- check examples/projection-order.tsr",block:true)]]
== Research direction
A natural next test is to keep only the dominant directions of one tensor unfolding and predict reconstruction error from the discarded singular values. Beyond Euclidean frames, chart transitions and metric-dependent operations require explicit domains and variance. Longer-term goals include typed morphisms, arithmetic observables and replayable proof packages.
#note("Sources and further reading")[#link(repo+"LANGUAGE.md")[Language specification]  ·  #link(repo+"docs/FIELDS.md")[Field dialect]  ·  #link(repo+"docs/SYMBOLIC.md")[Symbolic rules]  ·  #link(repo+"MATHEMATICAL_INTEGRITY.md")[Evidence policy] \
#link("https://github.com/nemonesciat/Tensor-Space/tree/f1de638e4235863af4bfff9bf5bd2e5490084f99")[Earlier Tensor Space 0.44 baseline]  ·  #link(repo+"ROADMAP.md")[TensorScript research plan]  ·  #link(repo+"lean/jacobi.lean")[Jacobi in Lean]]

#chapter("Mathematical IR","What survives translation?")
A formula may be entered as source, displayed as a network or read by a program. A translation must preserve which slots pair, when values are available and what kind of equality is being tested. The mathematical intermediate representation (IR) gives these views a common record.

== A wire has a type
#code("algebra-1.tsr")
Here $S in V ⊗ V$ and $F in V^* ⊗ V^*$. The node for $Q$ records two inputs, two summed indices and no free indices. The result is an integer. No metric is needed. The arrows on the slots already specify the pairing.

== Three ways to read a graph
#table(columns:(1fr,2.6fr),stroke:(bottom:.4pt+rgb("#bdced5")),inset:7pt,
 [*Program*],[*Information retained*],
 [Exact tensor],[Named spaces, ordered slots, shape, literal values, contraction plan, assumptions and requests.],
 [Polynomial chart],[Coordinates, component formulas, labels and differential operations.],
 [Live network],[Numerical sample, clock and dependencies. A delayed edge reads the preceding state.])
The versioned record includes the original source. Reading it rebuilds the graph and compares the fields. This catches a stale edit to the wiring. A consistent record can still come from an untrusted author.
#note("Reproduce")[Run `node src/cli.mjs ir examples/algebra-1.tsr`. Try `examples/field-flow.tsr` and `examples/liveLoop.live` beside it. Only the exact tensor branch currently feeds the component algebra.]

#chapter("Symbolic reduction","Why do six terms disappear?")
The symbols on the preceding page stand for all integer arrays satisfying the declared transpositions. Choose a basis. For each component, follow the allowed swaps and keep the sign of every path to the lexicographically first tuple.
$ F_(2 1) = -F_(1 2), quad S^(2 1) = S^(1 2). $
If a swap returns the same tuple with a minus sign, its component equals its own negative. Over the integers that component vanishes. In characteristic two this reasoning would need a different rule.

== Read the pairs
#table(columns:(1fr,1.5fr,1.5fr,1fr),stroke:(bottom:.4pt+rgb("#bdced5")),inset:9pt,
 [*Pair*],[*Forward*],[*Reverse*],[*Sum*],
 [$1,2$],[$F_(1 2) S^(1 2)$],[$-F_(1 2) S^(1 2)$],[$0$],
 [$1,3$],[$F_(1 3) S^(1 3)$],[$-F_(1 3) S^(1 3)$],[$0$],
 [$2,3$],[$F_(2 3) S^(2 3)$],[$-F_(2 3) S^(2 3)$],[$0$])
Remove the symmetry of $S$ and run again. The diagonal still vanishes. The three pairs now give six distinct monomials.
$ Q = sum_(i<j) F_(i j) (S^(i j) - S^(j i)). $
For a concrete counterexample take $F_(1 2)=1$, $F_(2 1)=-1$ and $S^(1 2)=1$ with all other entries zero. Then $Q=1$.

== Two meanings of normal form
The ordered expansion on page 5 keeps products of maps in sequence. Component reduction first assigns indices and only then sorts commuting scalar factors. This permits collection of coefficients while preserving matrix order.
#note("Evidence")[Vanishing residuals certify a polynomial identity in the chosen dimensions and under the recorded assumptions. Work and output limits produce diagnostics. Independent proof checking remains a separate step.]

#chapter("Coupled fields","A trace that knows the dimension")
Consider three two-forms at a point, indexed by an internal space $W$. A rank-four response $C$ acts on the form slots. The symmetric coupling $K$ pairs internal coordinates. The response $H$ feeds a second contraction with $F$ to give an endomorphism $P$.
#code("algebra-3.tsr")
The trace calculation needs only $n = dim V$ and $op("tr")(I) = n$.
$ op("tr")(T) = 4 op("tr")(P) - op("tr")(P) op("tr")(I) = (4-n) op("tr")(P). $
At $n=4$, the first diagonal entry of $T$ contains 306 monomials, yet the trace cancels. At $n=3$, the trace retains 72 monomials. This calculation tests a pointwise construction. It imposes no field equations.
#note("Experiment")[#link(app+"algebra-081.html#algebra")[Open the component explorer ↗] · Choose Coupled fields. Inspect $H$, then $T$, then the residual. Try dimension three. The middle workshop uses a symmetric tensor to raise both indices of a single two-form.]

#chapter("Research programme","From formulas to checked rules")
The first two stages have executable implementations and the third begins with signed transpositions. Each later stage needs a reference computation, a failing control and an example that readers can modify.
#table(columns:(.38fr,1.3fr,2.6fr),stroke:(bottom:.4pt+rgb("#bdced5")),inset:7pt,
 [*I*],[Representation],[Preserve types, operands, provenance and checks across source, graphs and execution.],
 [*II*],[Algebra],[Extend component polynomials and ordered map words to dimension-independent index reductions.],
 [*III*],[Assumptions],[Record hypotheses for cyclic identities and multi-term rewrites. Show which rule justified each step.],
 [*IV*],[Coefficients],[Specify rational, real, complex, polynomial and modular domains and their conversions.],
 [*V*],[Calculus],[Differentiate symbolically with explicit metric and connection hypotheses. Test contracted Bianchi.],
 [*VI*],[Planning],[Compare contraction orders by arithmetic work, memory and intermediate shapes. Control floating-point reassociation.],
 [*VII*],[Reuse],[Add namespaces, packages and versioned interfaces.],
 [*VIII*],[Execution],[Compare Python, native CPU and GPU backends with reference results.],
 [*IX*],[Proof],[Export derivations with hypotheses for independent checking in Lean.],
 [*X*],[Specification],[Publish language semantics, conformance tests and a portable reference implementation.])
#note("Costs have domains")[An execution plan can reduce temporary memory without changing a map. Information loss, lattice index, prime valuations, distortion and conditioning each require their own definition and law of composition. See page 10.]
