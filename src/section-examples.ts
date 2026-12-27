export const sectionExamples = [
  {
    title: 'Twisted triangle',
    source: `glue Triangle
space A = 2
space B = 2
space C = 2
seam AB A B = 1,0;0,1 | 1,0;0,1
seam BC B C = 1,0;0,1 | 1,0;0,1
off CA C A = 1,0;0,1 | 1,0;0,-1
probe = 0,1,0,1,0,1`,
  },
  {
    title: 'Affine patches',
    source: `glue Patches
space P = 2
space Q = 2
seam Join P Q = 1,1 | 1,0
off Slope P Q = 0,1 | 0,1
probe = 1,2,3,-1`,
  },
  {
    title: 'Dependent loop',
    source: `glue Cycle
space A = 1
space B = 1
space C = 1
seam AB A B = 1 | 1
seam BC B C = 1 | 1
seam CA C A = 1 | 1
probe = 1,1,1`,
  },
  {
    title: 'Tensor corner tests',
    source: `tensor Corners
space X = 2
space Y = 2
seam First X Y = 1,0 | 1,0
off Last X Y = 0,1 | 0,1
probe = 0,1,1,2`,
  },
  {
    title: 'Spectator axis',
    source: `tensor Layers
space X = 2
space Y = 2
space Z = 2
seam XY X Y = 1,0 | 0,1
off YZ Y Z = 1,0 | 1,0
probe = 1,0,0,0,0,1,1,0`,
  },
  {
    title: 'Arithmetic twist',
    source: `glue Twist
space A = 1
space B = 1
seam Same A B = 1 | 1
seam Flip A B = 1 | -1
probe = 1,1`,
  },
]
