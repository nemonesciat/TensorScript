# TensorScript language reference

A TensorScript program declares mathematical objects, defines new objects from them and records claims about the results. A type specifies the ordered spaces and variances of an object. A definition specifies its computation. An assertion specifies an equality to check. These three roles remain separate in the compiled program.

## Scope

[Volume I](MANUAL.md) defines the named integer language and develops its computational model. [Volume II](MANUAL-II.md) specifies the domains and evidence for the mathematical extensions. For a shorter account of the rules, see the [exact core](wiki/Exact-Core.md). This reference describes the additional forms accepted by the implementation. The [operation index](wiki/Index.md) is organized by evaluator.

| Question | Source form | Interpretation |
| --- | --- | --- |
| What are the components? | Typed literals and definitions | Exact arithmetic over the declared scalar domain |
| Is an equation an identity at these dimensions? | Symbolic inputs and polynomial operations | Componentwise polynomial comparison |
| Does an equation follow from stated premises? | [Map laws](wiki/Linear-Certificates.md) and [theories](wiki/Axioms.md) | Derivation relative to the rules and premises of the selected system |
| What happens at a point in a field? | [Coordinate charts](wiki/Charts.md) and [frames](wiki/Frames.md) | Symbolic differentiation or numerical evaluation, according to the operator |

The file extension alone does not specify the mathematical interpretation. In particular, several source forms use `.tsr`. The [command reference](wiki/Commands.md) names the evaluator and the input form for each command.

## Program structure

An exact program starts with an optional scalar domain, followed by space declarations, optional reusable definitions and a sequence of bindings and checks. Write one statement per line. The character `#` begins a comment. A binding may refer only to earlier definitions. Ordinary names are case-sensitive and match `[A-Za-z][A-Za-z0-9_]{0,31}`. The word `assert` is reserved.

```text
space V = 2
space W = 3
A : V -> W = matrix(1,2, 0,1, -1,3)
x : V = vector(2,1)
y = apply(A,x)
expected : W = vector(4,1,1)
assert y = expected
```

The compiler infers `y : W` from the types of A and x. The expected value is declared independently. Changing one of its entries can make the assertion false. Changing its type can make the assertion invalid before evaluation.

A binding introduces a node in a directed acyclic graph. Literal components supply data, references supply edges, and each operation determines its output slots. The [execution guide](wiki/Execution.md) describes the graph formats. The [formal core](wiki/Exact-Core.md#5-evaluation-and-equality) defines what the graph denotes.

## Types

The default coefficient ring is ℤ. An explicit first statement selects domain Int or domain Rat. In domain Rat, replace Int with Rat in scalar annotations and indexed outputs, and ℤ with ℚ in the module descriptions below. [Scalar domains](wiki/Scalar-Domains.md) specifies fraction syntax, limits and division. A **space** is a named finite free module with a chosen ordered basis. Its declared dimension is the rank of that module. Different names denote distinct types even at identical rank. A dual V* is Hom(V,ℤ). Int designates the scalar type and cannot name a space. In named programs give each vector, covector and matrix literal a type. The scalar literal `scalar(11)` has type Int. Inferred results may also carry a type annotation, which must agree. A matrix from V to W has shape dim W × dim V in row order. No implicit coercions, broadcasts, metrics or basis changes occur. In domain Rat, append `from Int` to a symbol declaration to extend integer components into the rationals. Bind such inputs with typed `fromInt(...)` literals. Use `assume nonzero(d)` for a named rational divisor before dividing and before any claims. This premise applies to every claim in the program. See [scalar extension and conditional equality](wiki/Scalar-Extension.md).

| Expression | Index spelling | Inputs | Result |
| --- | --- | --- | --- |
| apply(A,x) | A[^i,_j] x[^j] | A from V to W, x in V | W |
| compose(A,B) | A[^i,_j] B[^j,_k] | A from V to W, B from U to V | U → W |
| pair(f,y) | f[_i] y[^i] | f in W*, y in W | Int |
| pull(f,A) | f[_i] A[^i,_j] | f in W*, A from V to W | V* |
| outer(y,g) | y[^i] g[_j] | y in W, g in V* | V → W |
| trace(T) | T[^i,_i] | T from V to V | Int |
| add(a,b), sub(a,b) | | Matching types | Same type, componentwise |
| assert a = b | | Matching types | Componentwise equality |

A caret denotes an upper slot and an underscore a lower slot. Short index forms use one ASCII letter per index. In a contraction with an explicit output, index names match `[A-Za-z][A-Za-z0-9_]{0,15}`. Supported products have exactly the displayed slot order up to renaming indices. A contracted letter occurs once up and once down in the same space. Two distinct free letters form the displayed outer product. Split longer products into named steps. For a general contraction use the explicit output syntax in [Ordered tensor slots](#ordered-tensor-slots). Read the [pullback walkthrough](docs/SPACES.md).

## Library imports

After the space declarations, use import module.function(V) as alias. The alias is optional. Two-space entries take (V,W) in source-to-target order. Omitting parentheses selects declared spaces in order only when their count matches. The closed [library](docs/LIBRARY.md) resolves offline. Each import counts as a function. Imported nodes add origin with id and one-based definition step to tensorscript/3. The source line points to the import. Runtime values never enter the definition.

mul multiplies two scalars. In domain Rat, div divides two scalars with a nonzero divisor. asRow converts a vector to a covector with identical coordinates in the chosen basis. asColumn reverses the operation. Both depend on that basis. Use metric.flat and metric.sharp for explicit metric tables. Earlier user functions named mul, asRow or asColumn take precedence in user code. Library bodies always refer to the primitives.

## Reusable functions

See [one bracket, six calls](docs/FUNCTIONS.md). After declaring spaces and before top-level values, write def F(x : V, y : W*) : Int, local calculations, a final return and end on separate lines. Every parameter and the result need a type. A return accepts an operation, indexed expression, parameter or local value. Arguments can be names or nested calls. Each function can use its parameters, earlier locals, literals and previously defined functions. No recursion, implicit captures, nested declarations or local assertions. Signatures refer to the declared spaces, even when dimensions coincide.

In a named-space program, a right-hand side or return may nest calls up to eight levels deep, including the outer call. Arguments evaluate left to right before the enclosing operation. An inline literal passed directly to a user function inherits its parameter type. Give nonscalar literals passed to primitives a separate typed binding. Bind indexed expressions before passing them as arguments. Assertions still compare named values or use explicit quantified indices.

For example, in a program declaring space V = 2, the following definition computes a commutator.

```text
def bracket(A : V -> V, B : V -> V) : V -> V
  return sub(compose(A,B),compose(B,A))
end
```

Given endomorphisms A, B and C, write `T = bracket(A,bracket(B,C))`. Inspect `T.2a` for the second argument and `T.$return.1a` for the first product in the outer return. Numeric argument positions are one-based. Intermediate operations share their expression's source line and count toward the expansion limit. A typed user call retains its own definition lines in the expanded graph.

Up to 16 functions, 1–8 distinct parameters per function and 8 call frames are supported. The 40-node limit applies after expansion to each body and the program. A returned reference may use a copy node. The Workbench shares that reference. Dotted local names are private debugger paths and cannot be used in source.

Explicit domains select tensorscript/4, which adds a checked domain field to the source graph. Otherwise programs containing functions or nested calls use tensorscript/3. This adds the complete source (including comments) to the named graph. Expanded nodes carry an optional stack of function names (fn) and one-based call sites (line), outermost first. Node lines identify body statements and may repeat. The reader recompiles the supplied source and compares the entire tree before use. Printing returns the source unchanged. The following canonical printing and unique line conventions apply to versions 1 and 2.

## Bounds

Use up to 12 named spaces of dimensions 1–8, 40 definitions and 20 assertions. Source is limited to 2,048 lines and 65,536 UTF-16 code units for named programs, 32,768 for legacy programs. The CLI accepts 128 KiB. Each stored component is limited to 256 decimal digits. Violating a bound is an error. A failed assertion leaves results available for inspection.

## Compatibility and machine interchange

Without space declarations the original 0.1 syntax, fixed triples and 3×3 maps retain their `tensorscript/1` representation. That representation has format, nodes and checks. Nodes carry name, kind, op, args and line. Checks carry left, right and line. All lines are one-based, unique and ordered within each array.

Named declarations opt into `tensorscript/2`. The spaces list adds name, dimension and line for each declaration. Each node adds slots with upper and lower fields, either a space name or null. A vector has only an upper slot, a covector only a lower one, a map both and a scalar neither. Literal args are canonical decimal strings without plus, leading zeros or negative zero. Other args are names. Matrix order is row-major. See [typed JSON](examples/pullback.json).

readProgram validates fields, ordering, sizes, names and types by reconstructing canonical statements and compiling them. The invariant is compile(print(readProgram(p))) = readProgram(p). Printing preserves line positions and canonicalizes indexed products to calls. Comments and original spelling require saving the source. Unknown versions fail explicitly. Computed results and verification labels are outside the graph.

evaluate returns decimal-string arrays and a list of assertion booleans in assertion order. explain(program,name,index) uses a zero-based row-major offset and reports the contributing operand offsets. The visual inspector uses one-based labels. A Workbench projection is one-way. Keep the source or JSON for round trips.

## Proof maps

The separate [.bounds grammar](docs/BOUNDS.md) checks abstract implications. No tensor evaluation is promoted to a theorem by the map reader.

## Ordered tensor slots

Bracket an ordered, space-separated list of slots. V is upper and V* lower. Use tensor(...) in row-major order, last slot fastest. Scalars, vectors, covectors and maps retain their usual types. For general products use indexed factors followed by -> and a comma-separated list of signed free indices, or Int. A repeated index must appear twice with opposite signs on the same space. An unpaired index must occur once on the right with the same sign. Output order controls permutation. See [Ricci](examples/ricci.tsr).

This dense implementation caps each node at 16,384 components, each contraction at 16 factors and one million coordinate visits weighted by input slots. No fixed order cutoff applies to the language. Resource limits on source and integer size still apply. Tensor programs use the source-preserving graph with checked wire metadata. Lean expansion is limited to 12,000 component definitions and operand references combined. It exports concrete integer or rational equations and shares index planning with the compiler.

## Finite claims and local arithmetic

Use assert forall _i,_j : T[_i,_j] = T[_j,_i] or substitute exists. Both sides must be indexed products with exactly the declared free indices. Each side consumes one node. Tests range over basis coordinates only. Comparison follows the declared output order. See [scope and examples](docs/DOMAINS.md).

ord(x,p) gives the valuation of a nonzero signed integer. primePart(x,p) gives the positive power p raised to that valuation. Both arguments are named scalars. Supported primes are 2, 3, 5 and 7. Zero and unsupported primes are errors.

## Named products

Declare up to 16 structures after spaces and before calculations. Each has one to eight ordered, typed tensor fields. A constructor accepts named values in declaration order. Its fields may appear in a binding, a return or as arguments. Each field counts toward the graph budget.

```
space V = 2
structure Probe(point : V, form : V*)
x : V = vector(2,3)
f : V* = covector(4,-1)
sample = Probe(x,f)
answer = pair(sample.form,sample.point)
```

Products are immutable local groupings. Pass individual fields to functions. A whole product cannot yet be a parameter, result or nested field. Only declared fields are accessible with dot syntax. Dotted expansion paths in the debugger remain private. Graph version 3 retains the original source and represents field projections as typed copies.

## Generic spaces

After declaring concrete spaces, parameterize a function or structure with up to eight distinct fresh space names. They range over named free modules over the selected scalar domain. Genericity here covers dimensions, variance and slot words, with fixed rank per parameter type. Scalar domains and units remain fixed or external.

```text
space V = 2
structure Probe<X>(point : X, form : X*)
def measure<X>(x : X, f : X*) : Int
  sample = Probe(x,f)
  return pair(sample.form,sample.point)
end
x : V = vector(2,3)
f : V* = covector(4,-1)
a = measure(x,f)
b = measure<V>(vector(2,3),f)
assert a = b
```

Functions accept inferred or explicit positional space arguments. Inference matches the signed axes of the inputs simultaneously by name. Distinct parameters may specialize to the same space. Repeated parameters must agree throughout. Outputs never determine missing space arguments. Pass all spaces explicitly for output-only parameters and nested literals needing a generic expected type. Structure constructors infer from their named values. Every structure parameter must occur in a field.

The body must type-check with all formal spaces distinct, including unused definitions. A fixed literal cannot depend on a formal dimension. The constructors `dim(X)` and `identity(X)` produce an integer and an endomorphism respectively. Existing user functions with those names retain precedence. The specialization step regenerates these values and each contraction range before enforcing the ordinary limits. Graph version 3 records a generator on generated literals and the ordered list of concrete space names in generic call frames. Revalidation recomputes both from source.

## Formal maps

```
space V = 3
symbol A, B : End(V)
L = compose(A,add(A,B))
R = add(compose(A,A),compose(A,B))
expand L
simplify R
prove L = R
```

Declare symbols at top level after spaces and any functions. Use End(V) in a symbol declaration for V -> V. Rectangular symbols use U -> V. This mode accepts composition, addition, subtraction, identity, and copies, including functions lowering to these operations. The right side of prove may be the reserved name zero. Ordinary named equalities also become formal goals. With no requests the final map is simplified. A nonzero residual leaves a goal open. Unsupported operations including division are rejected.

The graph retains source and requests in version 3. Formal graphs require a 0.10 reader. The symbolic evaluator allows up to 512 terms per node, 64 factors per word, 161 graph visits per term and 32,768 combined visits and factors per compilation. The input program still observes the usual type and size rules. See [the derivation guide](docs/SYMBOLIC.md).

## Coordinate fields

A leading chart declaration selects the [polynomial field dialect](docs/FIELDS.md). Its exact checks compare coefficients. It does not yet mix with module declarations, symbolic words or Lean export.

## Slot dissection

[Example](examples/dissect.tsr) · For a nonzero integer column u put d = uᵀu, L = uuᵀ and C = dI − L. Since L² = dL and LC = 0, the two symmetric operators L/d and C/d project orthogonally onto the chosen line and its complement. Acting on just one slot leaves the other indices free. Along and Across are the two numerators. Divide each by d before comparing with floating-point output.

The portable dissectionSource(sizes, components, slot, direction) function emits ordinary TensorScript. It accepts row-major safe integers, a one-based slot and a matching integer direction, subject to compiler limits. Each slot is represented by a distinct Cartesian space with a lower index. The Euclidean identification is explicit in the choice of symmetric matrices. It does not infer a metric from data. Generated assertions check reconstruction, repeated line projection, annihilation and the matrix product LC on this example. They do not certify an arbitrary edited projector or the provenance of imported numbers.

## Comparing projection routes

In 0.11.2, [projection order](examples/projection-order.tsr) runs two products of slot projections on the same tensor. The compareRoutes function in src/dissection.ts takes sizes, integer entries, and two ordered lists of steps with slot, direction and part (along or across). The empty list acts as identity. Use at most 16 steps total and at least one, within compiler limits.

Each route has its own denominator. Left and Right are multiplied by the other denominator, so the actual difference is Gap divided by dA dB. A failed assertion supplies a counterexample at the first unequal row-major component. A passing equality checks the supplied tensor only. It does not show operator equality on all tensors.

## Static spherical spacetimes

[Spacetime programs](wiki/Spacetime.md) derive mixed Einstein components from F(r) and trace light or massive particles in a static region. Run `tsr spacetime examples/spacetime-1.tsr`. The IR stores exact expressions and launch data. Trajectories are numerical.

## Sphere eversion

[Topology programs](wiki/Topology.md) follow a material point on an immersed sphere, measure its induced metric with Gram operators and push a vector and its tensor square into ambient coordinates.

## Intersections and local maps

[Local programs](wiki/Neighborhoods.md) evaluate patches, Jacobians, numerical rank and tangent errors for eversion and three-component maps of two variables. Eversion programs also return pairs of crossing coordinates.

## Local Geometry Inspector

[Inspect field components](wiki/Inspector.md) at up to four probes. Compare degree-zero through degree-six Taylor approximations on the same coordinate slice and inspect sampled errors.

## Covariant Taylor comparisons

[Covariant Taylor programs](wiki/Covariant-Taylor.md) compare fields in a shared tangent space, including two routes to one endpoint, through order six on positive definite surface charts.

## Geodesic neighborhoods

[Neighborhood programs](wiki/Geodesic-Neighborhoods.md) reconstruct angular separation and normal-coordinate metric coefficients from a metric jet at one center. Compare through degree seven with independently traced geodesics.

[Geodesic atlas programs](wiki/Geodesic-Atlas.md) compose normal chart transitions, check a mixed tensor at one point and locate competing shortest paths on the unit sphere and flat torus.

[Tensor gluing](wiki/Tensor-Gluing.md) compares polynomial endomorphism fields across open chart overlaps and constructs smooth blends on their union.

[Shared geometry ports](wiki/Shared-Geometry.md) type and replay the disk link between Geodesic Atlas and Tensor Gluing.

[Studio view contracts](wiki/Studio-Views.md) preserve named slots and component indices when selecting a display.

## Disk curvature in the Geometry layout

[Open Geometry](https://nemonesciat.github.io/Tensor-Space/workshop-095.html#geometryStudio). Atlas and Gluing use their last applied programs. Link disks explicitly to share centers and radius. Each program retains its own tensor. Results distinguish a point comparison from regional compatibility. The Curvature editor builds an auxiliary metric from the **Atlas** disks only. Its strength changes the displayed field without rewriting the atlas or changing the metric used by either lab.

Run `tsr disk-curvature examples/geodesic-atlas-1.tsr` or provide a glue-fields program. The default strength is 0.6. The API `diskCurvature(source,strength)` accepts −2 through 2 and returns `sample([x,y])` and `grid(width)` for 4–128 columns. The grid samples cell centers west to east in rows from north to south. Angles are in radians.

For disk radius r, set f = strength × (r/π) × mean(h). On the unit sphere each h is the dot product with the unit center direction. On the flat square torus use (cos(x−a) + cos(y−b))/2 for center (a,b). These smooth modes satisfy Δh = −2h on the sphere and Δh = −h on the torus. For the new metric exp(2f)g the area factor is exp(2f), Gaussian curvature is exp(−2f)(K₀−Δf), and scalar curvature is twice that value. At strength zero K₀ is one on the unit sphere and zero on the torus. Grid sums require the reference area element as well as the area factor. The numerical integral test checks consistency with Gauss–Bonnet.

## Explorer World

[Open the interactive world](https://nemonesciat.github.io/Tensor-Space/world-096.html#world). Drag objects from the Workbench list into the world, or click + beside a name. Each placement copies the current numerical values. Several copies can have different poses and colors. Use Project to save the complete scene. **Export inputs** saves the numerical comparison for `tsr world world.json`. Try `tsr world examples/world.json` in the source checkout.

The `tensorscript/world/1` JSON object contains one input triple and an ordered objects array of up to 24 entries. Each entry declares name, frame `euclidean3`, kind and finite row-major values. A vector (3 entries) is constant. A map (9) acts on the common input u. A bilinear tensor (27, output index first) requires bindAxis = 1, 2 or 3 and evaluates T(eᵢ,u). Its displayed matrix consists of row i from each output slice, matching Workbench bind. No frame is inferred from an arbitrary sheet. The API operations worldSample and worldResults return the effective matrix when applicable, output vector and Euclidean length. Repeated names are allowed and order is preserved.

The mesh shows the image of the unit sphere. The arrow shows the output at the shared probe. Translation, visual rotation, magnification and visibility affect presentation only. Changing the bound axis or the input changes the mathematical observation. Hidden objects remain in the export. These are floating-point computations.

## Live wires

Open [Explorer World](https://nemonesciat.github.io/Tensor-Space/wires-097.html#liveWorld). Choose Wire and pick two linked objects. Two maps A then B create compose(B, A), so A acts first. A map and vector produce apply, two vectors produce add, and a bilinear tensor and vector bind the first input. Use the result's input selectors to change a connection. Placement, rotation and display scale are visual only. Freeze holds a copy. Links resolve by top-level name and kind.

Run `tsr wires examples/wires.json` or substitute an Export wires file. The tensorscript/wires/1 format contains Cartesian numerical inputs and named steps with op and two argument names. The planner wirePlan chooses an operation. runWires checks dependencies, types and cycles and evaluates apply, compose, add, bind, plus and minus. Other expressions become numerical leaves at export time. Save the Workbench source to retain parameter dependence.
