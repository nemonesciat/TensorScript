export const maps = [
  {
    title: 'ATG · lossless replication',
    source:
      '# Integral A and B act on one tensor leg, with BA = I.\n# Assume a local functional P monotone under these maps.\nmeasure initial : Price | P(T)\nmeasure encoded : Price | P(AT)\nmeasure restored : Price | P(BAT)\ngiven forward : encoded <= initial | Apply monotonicity to A\ngiven backward : restored <= encoded | Apply monotonicity to B\ngiven inverse : restored = initial | BA = I implies BAT = T\ngoal encoded = initial',
  },
  {
    title: 'BSD · rank equality',
    source: `# Logical outline of the rank argument for a fixed elliptic curve over ℚ.
# Only the two abstract inequalities are modeled. The analytic setup is assumed.
# https://github.com/openai/math/tree/main/preprints/On-the-Birch-and-Swinnerton-Dyer-Conjecture-for-elliptic-curves-over-Q-December-19-2026/
measure algebraic : Count | Mordell–Weil rank
measure analytic : Count | Order of vanishing at s = 1
given points : algebraic <= analytic | Vanishing from points · external theorem in the preprint
given zeros : analytic <= algebraic | Points from vanishing · external theorem in the preprint
goal algebraic = analytic`,
  },
  {
    title: 'Tensor rank · matching bounds',
    source: `# Assume a flattening of rank k and a decomposition of length k over one field.
measure flat : Count | Matrix rank of a flattening
measure tensor : Count | Minimum number of simple tensors
measure length : Count | Number of terms in a supplied decomposition
measure k : Count | Candidate rank
given lower : flat <= tensor | Each simple tensor flattens to a matrix of rank at most one
given upper : tensor <= length | Minimality of tensor rank
given witness : length = k | Assumed decomposition length
given minor : flat = k | Assumed matrix rank
goal tensor = k`,
  },
  {
    title: 'Linear algebra · factorization',
    source: `# A linear map factors through a finite-dimensional intermediate space.
measure image : Dimension | Rank of the composite
measure first : Dimension | Rank of the first map
measure middle : Dimension | Dimension of the intermediate space
given composition : image <= first | Mapping the first image cannot increase dimension
given inclusion : first <= middle | The first image lies in the intermediate space
goal image <= middle`,
  },
]
