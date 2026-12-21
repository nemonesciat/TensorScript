export const metricExamples = [
  {
    title: 'Expanding universe',
    hint: 'Compare the three time terms. Replace G with Ricci to see the effect of the trace correction.',
    source:
      'metricChart Cosmos(t,x,y,z)\ng = metric(Cosmos; -1,0,0,0, 0,t^2,0,0, 0,0,t^2,0, 0,0,0,t^2)\nG = einstein(g)\nprove divergence(G) = zero\n',
  },
  {
    title: 'Sheared warped space',
    hint: 'Inspect the off-diagonal Einstein entry. Change the fourth power to a square for a flat metric in curved coordinates.',
    source:
      'metricChart Warp(x,y,z)\ng = metric(Warp; 1,0,0, 0,1+x^4,1, 0,1,1)\nG = einstein(g)\nprove divergence(G) = zero\n',
  },
  {
    title: 'Curved surface',
    hint: 'Check that the scalar curvature varies while G vanishes identically in two dimensions.',
    source:
      'metricChart Patch(u,v)\ng = metric(Patch; 1,0, 0,u^4)\nG = einstein(g)\nprove divergence(G) = zero\n',
  },
  {
    title: 'Flat polar coordinates',
    hint: 'Nonzero connection coefficients can coexist with zero curvature. Inspect Γ and Riemann.',
    source:
      'metricChart Polar(r,a,z)\ng = metric(Polar; 1,0,0, 0,r^2,0, 0,0,1)\nG = einstein(g)\nprove divergence(G) = zero\n',
  },
]
