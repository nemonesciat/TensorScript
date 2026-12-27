export const cohomologyExamples = [
  {
    name: 'Triangle · open and filled',
    degree: 1,
    source: `domain Rat
complex Rim = 3,3
d 0 = -1,1,0, 0,-1,1, 1,0,-1
probe Rim 1 = 2,3,-4
probe Rim 1 = 2,3,-5

complex Disk = 3,3,1
d 0 = -1,1,0, 0,-1,1, 1,0,-1
d 1 = 1,1,1
probe Disk 1 = 2,3,-4`,
  },
  {
    name: 'Diagonal · no mesh',
    degree: 0,
    source: `domain Rat
# Restrict a + bx + cy + dxy to y = x
complex Restrict = 4,3
d 0 = 1,0,0,0, 0,1,1,0, 0,0,0,1
probe Restrict 0 = 0,-1,1,0`,
  },
  {
    name: 'Two evaluations · collision',
    degree: 1,
    source: `domain Rat
# Change the last 2 to 14 to separate the evaluations
complex Pair = 2,2
d 0 = 1,2, 1,2
probe Pair 1 = 0,1`,
  },
  {
    name: 'Homotopy · interval',
    degree: 0,
    source: `domain Rat
complex Path = 2,1
d 0 = -1,1
map Identity : Path -> Path
f 0 = 1,0,0,1
f 1 = 1
map Collapse : Path -> Path
f 0 = 1,0,1,0
f 1 = 0
homotopy Slide : Identity ~ Collapse
h 1 = 0,1`,
  },
  {
    name: 'Joint kernels · two axes',
    degree: 0,
    source: `domain Rat
# Four coordinates. Two projections must both vanish.
complex Joint = 4,2
d 0 = 1,0,0,0, 0,0,0,1
probe Joint 0 = 0,1,1,0
complex Extra = 1,1
d 0 = 1/2
sum Together = Joint + Extra`,
  },
]
