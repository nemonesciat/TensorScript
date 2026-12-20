export const bianchiExamples = [
  {
    title: 'First Bianchi · torsion free',
    hint: 'B is the coordinate derivative of the connection A. Each row expands one curvature term. Remove the symmetry of A to allow torsion.',
    remove: 'assume symmetric(A,2,3)',
    source:
      'abstract V\n# B^a_bcd = partial_b A^a_cd\nsymbol A : [V V* V*]\nsymbol B : [V V* V* V*]\nassume symmetric(A,2,3)\nassume symmetric(B,3,4)\nRbcd = B[^a,_c,_d,_b] - B[^a,_d,_c,_b] + A[^a,_c,_m] A[^m,_d,_b] - A[^a,_d,_m] A[^m,_c,_b]\nRcdb = B[^a,_d,_b,_c] - B[^a,_b,_d,_c] + A[^a,_d,_m] A[^m,_b,_c] - A[^a,_b,_m] A[^m,_d,_c]\nRdbc = B[^a,_b,_c,_d] - B[^a,_c,_b,_d] + A[^a,_b,_m] A[^m,_c,_d] - A[^a,_c,_m] A[^m,_b,_d]\nprove Rbcd + Rcdb + Rdbc = zero\n',
  },
  {
    title: 'Pair exchange · curvature',
    hint: 'Use skew symmetry in both pairs and the algebraic cyclic identity to derive pair exchange. Drop the cyclic rule to see what survives.',
    remove: 'assume cyclic(R,2,3,4)',
    source:
      'abstract V\nsymbol R : [V* V* V* V*]\nassume antisymmetric(R,1,2)\nassume antisymmetric(R,3,4)\nassume cyclic(R,2,3,4)\nLeft = R[_a,_b,_c,_d]\nRight = R[_c,_d,_a,_b]\nprove Left - Right = zero\n',
  },
  {
    title: 'Second Bianchi · connection',
    hint: 'Expand DᵢFⱼₖ = ∂ᵢFⱼₖ + [Aᵢ,Fⱼₖ] for a matrix connection. B and C represent first and second partials. Drop commutation of mixed partials and look for the six surviving terms.',
    remove: 'assume symmetric(C,3,4)',
    source:
      'abstract V\nabstract W\n# A^p_qi is the connection matrix along i on the fibre W.\n# B^p_qij = partial_i A^p_qj, C^p_qijk = partial_i B^p_qjk\nsymbol A : [W W* V*]\nsymbol B : [W W* V* V*]\nsymbol C : [W W* V* V* V*]\nassume symmetric(C,3,4)\nDijk = C[^p,_q,_i,_j,_k] - C[^p,_q,_i,_k,_j] + B[^p,_m,_i,_j] A[^m,_q,_k] + A[^p,_m,_j] B[^m,_q,_i,_k] - B[^p,_m,_i,_k] A[^m,_q,_j] - A[^p,_m,_k] B[^m,_q,_i,_j] + A[^p,_m,_i] B[^m,_q,_j,_k] - A[^p,_m,_i] B[^m,_q,_k,_j] - B[^p,_m,_j,_k] A[^m,_q,_i] + B[^p,_m,_k,_j] A[^m,_q,_i] + A[^p,_m,_i] A[^m,_n,_j] A[^n,_q,_k] - A[^p,_m,_i] A[^m,_n,_k] A[^n,_q,_j] - A[^p,_m,_j] A[^m,_n,_k] A[^n,_q,_i] + A[^p,_m,_k] A[^m,_n,_j] A[^n,_q,_i]\nDjki = C[^p,_q,_j,_k,_i] - C[^p,_q,_j,_i,_k] + B[^p,_m,_j,_k] A[^m,_q,_i] + A[^p,_m,_k] B[^m,_q,_j,_i] - B[^p,_m,_j,_i] A[^m,_q,_k] - A[^p,_m,_i] B[^m,_q,_j,_k] + A[^p,_m,_j] B[^m,_q,_k,_i] - A[^p,_m,_j] B[^m,_q,_i,_k] - B[^p,_m,_k,_i] A[^m,_q,_j] + B[^p,_m,_i,_k] A[^m,_q,_j] + A[^p,_m,_j] A[^m,_n,_k] A[^n,_q,_i] - A[^p,_m,_j] A[^m,_n,_i] A[^n,_q,_k] - A[^p,_m,_k] A[^m,_n,_i] A[^n,_q,_j] + A[^p,_m,_i] A[^m,_n,_k] A[^n,_q,_j]\nDkij = C[^p,_q,_k,_i,_j] - C[^p,_q,_k,_j,_i] + B[^p,_m,_k,_i] A[^m,_q,_j] + A[^p,_m,_i] B[^m,_q,_k,_j] - B[^p,_m,_k,_j] A[^m,_q,_i] - A[^p,_m,_j] B[^m,_q,_k,_i] + A[^p,_m,_k] B[^m,_q,_i,_j] - A[^p,_m,_k] B[^m,_q,_j,_i] - B[^p,_m,_i,_j] A[^m,_q,_k] + B[^p,_m,_j,_i] A[^m,_q,_k] + A[^p,_m,_k] A[^m,_n,_i] A[^n,_q,_j] - A[^p,_m,_k] A[^m,_n,_j] A[^n,_q,_i] - A[^p,_m,_i] A[^m,_n,_j] A[^n,_q,_k] + A[^p,_m,_j] A[^m,_n,_i] A[^n,_q,_k]\nprove Dijk + Djki + Dkij = zero\n',
  },
  {
    title: 'Second Bianchi · contraction',
    hint: 'D represents ∇ₑRₐᵦ𝒸𝒹. Assume its differential cyclic identity, then contract twice. For a metric-compatible connection the two terms represent ∇ₑ Scal and −2 div Ric. Remove cyclicity to reopen the result.',
    remove: 'assume cyclic(D,1,2,3)',
    source:
      'abstract V\n# D[e,a,b,c,d] represents the covariant derivative of R\nsymbol D : [V* V* V* V* V*]\nsymbol h : [V V]\nassume symmetric(h,1,2)\nassume antisymmetric(D,2,3)\nassume antisymmetric(D,4,5)\nassume cyclic(D,1,2,3)\nGradient = D[_e,_a,_b,_c,_d] h[^a,^c] h[^b,^d]\nDivergence = D[_a,_b,_e,_d,_c] h[^a,^c] h[^b,^d]\nprove Gradient - 2 Divergence = zero\n',
  },
]
