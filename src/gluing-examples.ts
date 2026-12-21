export const gluingExamples = [
  'glueFields Equator\nsurface = sphere\nA = -1,-0.35\nB = 0,0.85\nC = 1,-0.35\nradius = 1.65\nfieldA = I:1 R:0,1 P:1\nfieldB = I:2,0,-1 R:0,1 H:-1\nfieldC = I:1,0,2 R:0,1 P:1\nmode = strict\ngrid = 80',
  'glueFields Agreement\nsurface = sphere\nA = -1,-0.35\nB = 0,0.85\nC = 1,-0.35\nradius = 1.65\nfieldA = I:1 R:0,1 P:1\nfieldB = I:2,0,-1 R:0,1 H:-1\nfieldC = I:1 R:0,1 P:1\nmode = strict\ngrid = 80',
  'glueFields Periodic\nsurface = torus\nA = -2.6,0\nB = 3,1\nC = 2.6,0\nradius = 1.65\nfieldA = I:1 R:0,1 P:1\nfieldB = I:2,0,-1 R:0,1 H:-1\nfieldC = I:1,0,2 R:0,1 P:1\nmode = blend\ngrid = 80',
]
