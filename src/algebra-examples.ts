export const algebraExamples = [
  `space V = 3
symbol S : [V V]
symbol F : [V* V*]
assume symmetric(S,1,2)
assume antisymmetric(F,1,2)
Q = F[_i,_j] S[^i,^j] -> Int
prove Q = zero
`,
  `space V = 4
symbol h : [V V]
symbol F : [V* V*]
assume symmetric(h,1,2)
assume antisymmetric(F,1,2)
U = h[^i,^k] h[^j,^l] F[_k,_l] -> ^i,^j
P = U[^i,^k] F[_j,_k] -> ^i,_j
s = trace(P)
I = identity(V)
D = s[] I[^i,_j] -> ^i,_j
Twice = add(P,P)
Four = add(Twice,Twice)
T = sub(Four,D)
residual = trace(T)
prove residual = zero
`,
  `space V = 4
space W = 3
symbol C : [V V V V]
symbol K : [W* W*]
symbol F : [W V* V*]
assume antisymmetric(C,1,2)
assume antisymmetric(C,3,4)
assume symmetric(K,1,2)
assume antisymmetric(F,2,3)
H = C[^i,^j,^k,^l] K[_a,_b] F[^b,_k,_l] -> _a,^i,^j
P = H[_a,^i,^k] F[^a,_j,_k] -> ^i,_j
s = trace(P)
I = identity(V)
D = s[] I[^i,_j] -> ^i,_j
Twice = add(P,P)
Four = add(Twice,Twice)
T = sub(Four,D)
residual = trace(T)
prove residual = zero
`,
]
