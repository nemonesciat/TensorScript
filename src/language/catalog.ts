import { domains } from './domains.ts'
/** Offline definitions. @V and @W stand only for declared coordinate spaces. */
export type Entry = {
  id: string
  title: string
  formula: string
  assumptions: string
  signature: string
  body: string
  example: string
  dimension?: number
}

export const library: readonly Entry[] = [
  ...domains,
  {
    id: 'geometry.leviCivita',
    title: 'Levi-Civita volume form',
    formula: 'ε(x,y,z) = det[x y z]',
    assumptions:
      'Positive orthonormal coordinates in Euclidean 3-space. Swap x and y to reverse orientation. This is the volume form evaluated on three vectors.',
    dimension: 3,
    signature: '(x : @V, y : @V, z : @V) : Int',
    body: `e1 : @V* = covector(1,0,0)
e2 : @V* = covector(0,1,0)
e3 : @V* = covector(0,0,1)
x1 = pair(e1,x)
x2 = pair(e2,x)
x3 = pair(e3,x)
y1 = pair(e1,y)
y2 = pair(e2,y)
y3 = pair(e3,y)
z1 = pair(e1,z)
z2 = pair(e2,z)
z3 = pair(e3,z)
a = mul(y2,z3)
b = mul(y3,z2)
c = mul(y3,z1)
d = mul(y1,z3)
e = mul(y1,z2)
f = mul(y2,z1)
minor1 = sub(a,b)
minor2 = sub(c,d)
minor3 = sub(e,f)
term1 = mul(x1,minor1)
term2 = mul(x2,minor2)
term3 = mul(x3,minor3)
partial = add(term1,term2)
return add(partial,term3)`,
    example: `x : V = vector(2,0,0)
y : V = vector(1,3,0)
z : V = vector(0,1,2)
volume = leviCivita(x,y,z)
expected = scalar(12)
assert volume = expected`,
  },
  {
    id: 'metric.flat',
    title: 'Lower an index',
    formula: 'x♭ᵢ = Gᵢⱼ xʲ',
    assumptions:
      'G stores metric coefficients in the chosen basis. Supply a symmetric nondegenerate table. Try the Lorentzian diagonal (−1,1).',
    signature: '(G : @V -> @V, x : @V) : @V*',
    body: `components = apply(G,x)
return asRow(components)`,
    example: `G : V -> V = matrix(-1,0,0,1)
x : V = vector(5,3)
dual = flat(G,x)
interval = pair(dual,x)
expected = scalar(-16)
assert interval = expected`,
  },
  {
    id: 'metric.sharp',
    title: 'Raise an index',
    formula: 'α♯ⁱ = Gⁱʲ αⱼ',
    assumptions:
      'Supply the inverse metric H explicitly. Here the Lorentzian metric is its own inverse. General inverses can require fractions outside the integer language.',
    signature: '(H : @V -> @V, alpha : @V*) : @V',
    body: `components = asColumn(alpha)
return apply(H,components)`,
    example: `import metric.flat(V)
G : V -> V = matrix(-1,0,0,1)
x : V = vector(5,3)
dual = flat(G,x)
back = sharp(G,dual)
assert back = x`,
  },
  {
    id: 'metric.inner',
    title: 'Metric pairing',
    formula: 'g(x,y) = xᵀ G y',
    assumptions:
      'Supply a metric table in a fixed basis. The example uses an indefinite metric and a nonzero null vector.',
    signature: '(G : @V -> @V, x : @V, y : @V) : Int',
    body: `row = asRow(x)
column = apply(G,y)
return pair(row,column)`,
    example: `G : V -> V = matrix(-1,0,0,1)
x : V = vector(3,3)
interval = inner(G,x,x)
zero = scalar(0)
assert interval = zero`,
  },
  {
    id: 'forms.wedge',
    title: 'Wedge of two one-forms',
    formula: '(α ∧ β)(x,y) = α(x)β(y) − α(y)β(x)',
    assumptions: 'Evaluate an alternating two-form on a pair of vectors. No metric is required.',
    signature: '(alpha : @V*, beta : @V*, x : @V, y : @V) : Int',
    body: `ax = pair(alpha,x)
ay = pair(alpha,y)
bx = pair(beta,x)
by = pair(beta,y)
direct = mul(ax,by)
crossed = mul(ay,bx)
return sub(direct,crossed)`,
    example: `a : V* = covector(1,0)
b : V* = covector(0,1)
x : V = vector(2,1)
y : V = vector(1,3)
area = wedge(a,b,x,y)
expected = scalar(5)
assert area = expected`,
  },
  {
    id: 'forms.hodge',
    title: 'Hodge star on one-forms',
    formula: '⋆(a dx + b dy) = −b dx + a dy',
    assumptions:
      'Oriented orthonormal Euclidean plane with dx ∧ dy positive. Applying the star twice negates the one-form.',
    dimension: 2,
    signature: '(alpha : @V*) : @V*',
    body: `turn : @V -> @V = matrix(0,1,-1,0)
return pull(alpha,turn)`,
    example: `a : V* = covector(2,3)
b = hodge(a)
c = hodge(b)
expected : V* = covector(-2,-3)
assert c = expected`,
  },
  {
    id: 'forms.exterior',
    title: 'Exterior derivative of a one-form',
    formula: '(dα)ᵢⱼ = ∂ᵢαⱼ − ∂ⱼαᵢ',
    assumptions:
      'Supply two partial derivatives as scalars in a coordinate frame. For α = x dy − y dx, the xy component is 2.',
    signature: '(diAj : Int, djAi : Int) : Int',
    body: 'return sub(diAj,djAi)',
    example: `dxAy = scalar(1)
dyAx = scalar(-1)
curl = exterior(dxAy,dyAx)
expected = scalar(2)
assert curl = expected`,
  },
  {
    id: 'forms.coboundary',
    title: 'Discrete exterior derivative',
    formula: 'dₖ c = Dₖ c',
    assumptions:
      'V and W hold cochains on consecutive degrees. Supply the oriented incidence matrix. The example walks around a triangle and verifies d² on a sample.',
    signature: '(D : @V -> @W, c : @V) : @W',
    body: 'return D[^i,_j] c[^j]',
    example: `import forms.coboundary(W,F) as boundary
D : V -> W = matrix(-1,1,0,0,-1,1,1,0,-1)
E : W -> F = matrix(1,1,1)
x : V = vector(2,5,9)
edges = coboundary(D,x)
face = boundary(E,edges)
zero : F = vector(0)
assert face = zero`,
  },
  {
    id: 'geometry.christoffel',
    title: 'Christoffel contribution',
    formula: '(Γᵢ v)ᵏ = Γᵏᵢⱼ vʲ',
    assumptions:
      'Supply one fixed-direction slice of the connection coefficients in a coordinate frame. Christoffel symbols depend on the frame. This term alone omits the ordinary derivative.',
    signature: '(Gamma : @V -> @V, v : @V) : @V',
    body: 'return Gamma[^k,_j] v[^j]',
    example: `Gamma : V -> V = matrix(0,-1,1,0)
v : V = vector(2,3)
term = christoffel(Gamma,v)
expected : V = vector(-3,2)
assert term = expected`,
  },
  {
    id: 'geometry.covariant',
    title: 'Covariant derivative',
    formula: '∇ᵢ v = ∂ᵢ v + Γᵢ v',
    assumptions:
      'Supply the ordinary derivative and one connection matrix in the same frame. Try cancellation for a parallel vector.',
    signature: '(Gamma : @V -> @V, v : @V, dv : @V) : @V',
    body: `correction = apply(Gamma,v)
return add(dv,correction)`,
    example: `Gamma : V -> V = matrix(0,-1,1,0)
v : V = vector(2,3)
dv : V = vector(3,-2)
change = covariant(Gamma,v,dv)
zero : V = vector(0,0)
assert change = zero`,
  },
  {
    id: 'gauge.curvature',
    title: 'Gauge curvature',
    formula: 'Fᵢⱼ = ∂ᵢAⱼ − ∂ⱼAᵢ + [Aᵢ,Aⱼ]',
    assumptions:
      'Use D = ∂ + A in commuting coordinates. Supply derivative matrices. Even constant noncommuting connections can have nonzero curvature.',
    signature: '(Ai : @V -> @V, Aj : @V -> @V, diAj : @V -> @V, djAi : @V -> @V) : @V -> @V',
    body: `derivative = sub(diAj,djAi)
forward = compose(Ai,Aj)
reverse = compose(Aj,Ai)
bracket = sub(forward,reverse)
return add(derivative,bracket)`,
    example: `A : V -> V = matrix(0,1,0,0)
B : V -> V = matrix(0,0,1,0)
Z : V -> V = matrix(0,0,0,0)
F = curvature(A,B,Z,Z)
expected : V -> V = matrix(1,0,0,-1)
assert F = expected`,
  },
  {
    id: 'algebra.commutator',
    title: 'Commutator',
    formula: '[A,B] = AB − BA',
    assumptions: 'Endomorphisms of one space. The example checks the trace of the bracket.',
    signature: '(A : @V -> @V, B : @V -> @V) : @V -> @V',
    body: `forward = compose(A,B)
reverse = compose(B,A)
return sub(forward,reverse)`,
    example: `A : V -> V = matrix(0,1,0,0)
B : V -> V = matrix(0,0,1,0)
C = commutator(A,B)
t = trace(C)
zero = scalar(0)
assert t = zero`,
  },
  {
    id: 'dual.pullback',
    title: 'Pull back a covector',
    formula: '(A* f)(x) = f(Ax)',
    assumptions: 'A map V → W sends vectors forward and covectors backward. No metric is required.',
    signature: '(A : @V -> @W, f : @W*) : @V*',
    body: 'return f[_i] A[^i,_j]',
    example: `A : V -> W = matrix(1,2,0,1,-1,3)
f : W* = covector(3,-2,1)
x : V = vector(2,1)
g = pullback(A,f)
left = pair(g,x)
y = apply(A,x)
right = pair(f,y)
assert left = right`,
  },
  {
    id: 'arithmetic.memory',
    title: 'Arithmetic memory · pairing difference',
    formula: 'AC + BD − AD − BC = (A − B)(C − D)',
    assumptions:
      'ATG-inspired matrix model comparing aligned and crossed pairings. Composition order matters. This verifies the selected example.',
    signature: '(A : @V -> @V, B : @V -> @V, C : @V -> @V, D : @V -> @V) : @V -> @V',
    body: `AC = compose(A,C)
BD = compose(B,D)
AD = compose(A,D)
BC = compose(B,C)
aligned = add(AC,BD)
crossed = add(AD,BC)
return sub(aligned,crossed)`,
    example: `A : V -> V = matrix(1,1,0,1)
B : V -> V = matrix(0,-1,1,0)
C : V -> V = matrix(1,0,0,2)
D : V -> V = matrix(0,1,1,0)
gap = memory(A,B,C,D)
first = sub(A,B)
second = sub(C,D)
factored = compose(first,second)
assert gap = factored`,
  },
]
