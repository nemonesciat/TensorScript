export const covariantExamples = [
  'covariantTaylor Latitude(x,y)\nmetric = 1; 0; sin(x)^2\npath = pi/3; t\nslots = u\nfield = 1; 0\nrange = 3.141592653589793\norder = 4\nsteps = 96\ndetour = 0.45',
  'covariantTaylor Meridian(x,y)\nmetric = 1; 0; sin(x)^2\npath = 0.6+t; 0\nslots = u\nfield = 0; 1/sin(x)\nrange = 1.8\norder = 4\nsteps = 96',
  'covariantTaylor Metric(x,y)\nmetric = 1; 0; sin(x)^2\npath = 0.6+t; t\nslots = dd\nfield = 1; 0; 0; sin(x)^2\nrange = 1.8\norder = 4\nsteps = 96',
  'covariantTaylor Hyperbolic(x,y)\nmetric = 1/y^2; 0; 1/y^2\npath = t; 1\nslots = d\nfield = 1; 0\nrange = 2\norder = 4\nsteps = 96',
  'covariantTaylor Polar(x,y)\nmetric = 1; 0; x^2\npath = 1+t; t\nslots = ud\nfield = 1; 0; 0; 1\nrange = 2\norder = 4\nsteps = 96',
  'covariantTaylor Wave(x,y)\nmetric = 1; 0; sin(x)^2\npath = pi/3; t\nslots = u\nfield = cos(y); sin(y)\nrange = 2\norder = 4\nsteps = 96',
]
