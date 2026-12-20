export const connectionExamples = [
  {
    title: 'First Bianchi · automatic',
    hint: 'Start from a torsion-free tangent connection. Follow each curvature expansion, then sum cyclically.',
    remove: 'assume torsionFree(A)',
    source:
      'abstract V\nconnection A : V over V\nassume torsionFree(A)\nRbcd = curvature(A,^a,_b,_c,_d)\nRcdb = curvature(A,^a,_c,_d,_b)\nRdbc = curvature(A,^a,_d,_b,_c)\nprove Rbcd + Rcdb + Rdbc = zero\n',
  },
  {
    title: 'Second Bianchi · automatic',
    hint: 'The fibre connection acts on the two endomorphism slots. Sum these three derivatives for the exterior Bianchi identity.',
    remove: 'assume commuting(A)',
    source:
      'abstract V\nabstract W\nconnection A : W over V\nassume commuting(A)\nDijk = exterior(A,_i,curvature(A,^p,_q,_j,_k))\nDjki = exterior(A,_j,curvature(A,^p,_q,_k,_i))\nDkij = exterior(A,_k,curvature(A,^p,_q,_i,_j))\nprove Dijk + Djki + Dkij = zero\n',
  },
  {
    title: 'Tangent curvature · full ∇',
    hint: 'Compare all four slot corrections with the exterior case. Removing torsion freedom leaves extra terms.',
    remove: 'assume torsionFree(A)',
    source:
      'abstract V\nconnection A : V over V\nassume commuting(A)\nassume torsionFree(A)\nDijk = covariant(A,_i,curvature(A,^p,_q,_j,_k))\nDjki = covariant(A,_j,curvature(A,^p,_q,_k,_i))\nDkij = covariant(A,_k,curvature(A,^p,_q,_i,_j))\nprove Dijk + Djki + Dkij = zero\n',
  },
  {
    title: 'Dual pairing · product rule',
    hint: 'The correction on w cancels the correction on v. Remove the second partial term and inspect the gap.',
    remove: ' + w[_a] dv[^a,_i]',
    source:
      'abstract V\nconnection A : V over V\nsymbol w : V*\nsymbol v : V\nPair = covariant(A,_i,w[_a] v[^a])\nParts = dw[_a,_i] v[^a] + w[_a] dv[^a,_i]\nprove Pair - Parts = zero\n',
  },
]
