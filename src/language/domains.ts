import type { Entry } from './catalog.ts'

export const domains: Entry[] = [
  {
    id: 'geometry.ricci',
    title: 'Ricci contraction',
    formula: 'Ricⱼₗ = Σᵢ Rⁱⱼᵢₗ',
    assumptions:
      'One curvature tensor at a point, with the upper index first. The example uses curvature +1 in two orthonormal directions.',
    signature: '(R : [@V @V* @V* @V*]) : [@V* @V*]',
    body: 'return R[^i,_j,_i,_l] -> _j,_l',
    example: `I : V -> V = matrix(1,0,0,1)
g : [V* V*] = tensor(1,0,0,1)
P = I[^i,_k] g[_j,_l] -> ^i,_j,_k,_l
Q = I[^i,_l] g[_j,_k] -> ^i,_j,_k,_l
R = sub(P,Q)
Ric = ricci(R)
assert Ric = g`,
  },
  {
    id: 'geometry.pullMetric',
    title: 'Metric in a chart',
    formula: 'h = Jᵀ g J',
    assumptions:
      'Supply the Jacobian J at a point and a covariant metric g on the target. A chart transition requires an invertible Jacobian. The example is an immersion of a plane into three-space.',
    signature: '(J : @V -> @W, g : [@W* @W*]) : [@V* @V*]',
    body: 'return J[^a,_i] g[_a,_b] J[^b,_j] -> _i,_j',
    example: `J : V -> W = matrix(1,0,0,1,1,1)
g : [W* W*] = tensor(1,0,0,0,1,0,0,0,1)
h = pullMetric(J,g)
answer : [V* V*] = tensor(2,1,1,2)
assert h = answer
assert forall _i,_j : h[_i,_j] = h[_j,_i]`,
  },
  {
    id: 'representation.symmetric',
    title: 'Symmetric square generator',
    formula: 'x ⊗ y + y ⊗ x',
    assumptions:
      'An invariant under swapping slots. Over the integers the diagonal doubles. This is the unnormalized symmetrizer.',
    signature: '(x : @V, y : @V) : [@V @V]',
    body: `xy = x[^i] y[^j] -> ^i,^j
yx = xy[^i,^j] -> ^j,^i
return add(xy,yx)`,
    example: `x : V = vector(1,2)
y : V = vector(3,4)
S = symmetric(x,y)
assert forall ^i,^j : S[^i,^j] = S[^j,^i]`,
  },
  {
    id: 'representation.exterior',
    title: 'Exterior square generator',
    formula: 'x ⊗ y − y ⊗ x',
    assumptions:
      'An alternating two-vector in tensor coordinates. The example checks the action of a shear on both slots.',
    signature: '(x : @V, y : @V) : [@V @V]',
    body: `xy = x[^i] y[^j] -> ^i,^j
yx = xy[^i,^j] -> ^j,^i
return sub(xy,yx)`,
    example: `x : V = vector(1,2)
y : V = vector(3,4)
B = exterior(x,y)
A : V -> V = matrix(1,2,0,1)
u = apply(A,x)
v = apply(A,y)
left = exterior(u,v)
right = A[^i,_k] A[^j,_l] B[^k,^l] -> ^i,^j
assert left = right`,
  },
  {
    id: 'representation.action',
    title: 'Tensor-square action',
    formula: 'ρ(A) = A ⊗ A',
    assumptions:
      'Each group element acts by a supplied integer representation matrix. The example checks the relation s² = 1 for the cyclic group of order two.',
    signature: '(A : @V -> @V) : [@V @V @V* @V*]',
    body: 'return A[^i,_k] A[^j,_l] -> ^i,^j,_k,_l',
    example: `s : V -> V = matrix(0,1,1,0)
I : V -> V = matrix(1,0,0,1)
S = action(s)
unit = action(I)
square = S[^i,^j,_a,_b] S[^a,^b,_k,_l] -> ^i,^j,_k,_l
assert square = unit`,
  },
  {
    id: 'category.square',
    title: 'Commuting square',
    formula: 'B F − F A',
    assumptions:
      'F is a morphism of endomorphism pairs precisely when this difference vanishes. Try changing one row of F.',
    signature: '(A : @V -> @V, B : @W -> @W, F : @V -> @W) : @V -> @W',
    body: `left = compose(B,F)
right = compose(F,A)
return sub(left,right)`,
    example: `A : V -> V = matrix(0,1,1,0)
B : W -> W = matrix(0,1,0,1,0,0,0,0,1)
F : V -> W = matrix(1,0,0,1,1,1)
defect = square(A,B,F)
zero : V -> W = matrix(0,0,0,0,0,0)
assert defect = zero`,
  },
  {
    id: 'category.tensorSquare',
    title: 'Tensor square functor',
    formula: 'F(f) = f ⊗ f',
    assumptions:
      'Integer linear maps between two based modules. Compare the tensor square of a composite with the composite of the tensor squares.',
    signature: '(f : @V -> @W) : [@W @W @V* @V*]',
    body: 'return f[^i,_k] f[^j,_l] -> ^i,^j,_k,_l',
    example: `import category.tensorSquare(W,V) as reverse
import category.tensorSquare(V,V) as endo
f : V -> W = matrix(1,0,0,1,1,1)
g : W -> V = matrix(1,0,1,0,1,0)
gf = compose(g,f)
left = endo(gf)
A = tensorSquare(f)
B = reverse(g)
right = B[^i,^j,_a,_b] A[^a,^b,_k,_l] -> ^i,^j,_k,_l
assert left = right`,
  },
  {
    id: 'arithmetic.replication',
    title: 'Integral lattice retraction',
    formula: 'B A = I',
    assumptions:
      'An integral left inverse on the full source lattice preserves the original vector. Compare the separate monotonicity argument in Proof maps.',
    signature: '(A : @V -> @W, B : @W -> @V) : @V -> @V',
    body: 'return compose(B,A)',
    example: `A : V -> W = matrix(1,0,0,1,1,1)
B : W -> V = matrix(1,0,0,0,1,0)
roundtrip = replication(A,B)
I : V -> V = matrix(1,0,0,1)
assert roundtrip = I`,
  },
  {
    id: 'arithmetic.valuation',
    title: 'Local valuation',
    formula: 'vₚ(x) = largest e with pᵉ dividing x',
    assumptions:
      'Input a nonzero integer and one of 2, 3, 5, 7. The example tests additivity on products at p = 2.',
    signature: '(x : Int, p : Int) : Int',
    body: 'return ord(x,p)',
    example: `p = scalar(2)
x = scalar(-12)
y = scalar(10)
xy = mul(x,y)
left = valuation(xy,p)
a = valuation(x,p)
b = valuation(y,p)
right = add(a,b)
assert left = right`,
  },
  {
    id: 'arithmetic.localPart',
    title: 'Local factors and global size',
    formula: 'p raised to the power vₚ(x)',
    assumptions:
      'Positive prime-power part for primes 2, 3, 5, 7. Reconstruction is exact for positive integers supported on the chosen primes. Try 84 and inspect the missing factor.',
    signature: '(x : Int, p : Int) : Int',
    body: 'return primePart(x,p)',
    example: `x = scalar(60)
p = scalar(2)
q = scalar(3)
r = scalar(5)
a = localPart(x,p)
b = localPart(x,q)
c = localPart(x,r)
ab = mul(a,b)
rebuilt = mul(ab,c)
assert rebuilt = x`,
  },
  {
    id: 'logic.swap',
    title: 'Finite witnesses and symmetry',
    formula: '∃ i,j  Tᵢⱼ = Tⱼᵢ',
    assumptions:
      'Check every coordinate in the chosen basis or request one witness. Change exists to forall to expose the asymmetric off-diagonal entries.',
    signature: '(T : [@V* @V*]) : [@V* @V*]',
    body: 'return T[_i,_j] -> _j,_i',
    example: `T : [V* V*] = tensor(1,2,3,4)
S = swap(T)
assert exists _i,_j : T[_i,_j] = S[_i,_j]`,
  },
]
