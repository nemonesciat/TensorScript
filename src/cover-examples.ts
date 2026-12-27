export const coverExamples = [
  {
    title: 'Missing triple',
    source: `coarse = ABC
fine = AB AC BC
parents = A:A B:B C:C
degree = 1
data = 1,0,0`,
  },
  {
    title: 'Split an edge',
    source: `coarse = AB AC BC
fine = AD BD AC BC
parents = A:A B:B C:C D:A
degree = 1
data = 1,0,0,0`,
  },
  {
    title: 'Cut the loop',
    source: `coarse = AB AC BC
fine = AB BC
parents = A:A B:B C:C
degree = 1
data = 1,2`,
  },
  {
    title: 'Tetrahedral shell',
    source: `coarse = ABCD
fine = ABC ABD ACD BCD
parents = A:A B:B C:C D:D
degree = 2
data = 1,0,0,0`,
  },
  {
    title: 'Reversed orientation',
    source: `coarse = AB AC BC
fine = XY XZ YZ
parents = X:B Y:A Z:C
degree = 1
data = 1,2,1`,
  },
]
