export const descentExamples = [
  {
    title: 'Reflected loop',
    source: `patch A = 2
patch B = 2
patch C = 2
seam AB = 1,0;0,1 | 1,0;0,1
seam BC = 1,0;0,1 | 1,0;0,1
seam AC = 1,0;0,-1 | 1,0;0,1
seed A = 1,1`,
  },
  {
    title: 'Tensor square · reflection',
    source: `patch A = 4
patch B = 4
patch C = 4
seam AB = 1,0,0,0;0,-1,0,0;0,0,-1,0;0,0,0,1 | 1,0,0,0;0,1,0,0;0,0,1,0;0,0,0,1
seam BC = 1,0,0,0;0,1,0,0;0,0,1,0;0,0,0,1 | 1,0,0,0;0,1,0,0;0,0,1,0;0,0,0,1
seed A = 1,2,3,4`,
  },
  {
    title: 'Three compatible frames',
    source: `patch A = 1
patch B = 1
patch C = 1
seam AB = 2 | 1
seam BC = 3 | 1
seam AC = 6 | 1
triple ABC = 3 | 1 | 1
seed A = 1/2`,
  },
  {
    title: 'Partial observation',
    source: `patch A = 2
patch B = 2
patch C = 1
seam AB = 1,0 | 1,0
seam BC = 0,1 | 1
seed A = 2,3`,
  },
  {
    title: 'Blocked extension',
    source: `patch A = 2
patch B = 1
seam AB = 1,0;0,1 | 1;0
seed A = 3,1`,
  },
]
