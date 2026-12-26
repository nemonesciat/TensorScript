import type { Graph, Particle } from './feynman.ts'
function builder() {
  const g: Graph = { points: [], edges: [] }
  function v(x: number, y: number, leg = false, z = 0) {
    g.points.push({ x, y, z, leg })
    return g.points.length - 1
  }
  function line(a: number, b: number, bend = 0, type: Particle = 'fermion') {
    g.edges.push({ a, b, bend, type })
  }
  function light(a: number, b: number, bend = 0) {
    line(a, b, bend, 'photon')
  }
  return { g, v, line, light }
}
function openChain(n: number, arcs: number[][], probe = false) {
  const { g, v, line, light } = builder()
  const nodes = Array.from({ length: n }, (_, j) =>
    v(160 + (j * 480) / (n - 1), 265, false, j % 2 ? 22 : -22),
  )
  let prev = v(55, 265, true)
  for (const u of [...nodes, v(745, 265, true)]) {
    line(prev, u)
    prev = u
  }
  for (const [a, b, k] of arcs) light(nodes[a], nodes[b], k)
  if (probe) light(v(400, 413, true), nodes[1])
  return g
}
function bubble(insertion = false) {
  const { g, v, line, light } = builder()
  const a = v(245, 205),
    b = v(555, 205)
  line(a, b, -102)
  line(b, a, -102)
  if (!insertion) {
    light(v(65, 205, true), a)
    light(b, v(735, 205, true))
  } else {
    const x = v(210, 371),
      y = v(590, 371)
    line(v(55, 371, true), x)
    line(x, y)
    line(y, v(745, 371, true))
    light(x, a, -65)
    light(b, y, -65)
  }
  return g
}
function box() {
  const { g, v, line, light } = builder()
  const c = [v(265, 98), v(535, 98), v(535, 355), v(265, 355)]
  c.forEach((u, i) => {
    line(u, c[(i + 1) % 4])
    light(v(i === 0 || i === 3 ? 70 : 730, i < 2 ? 58 : 395, true), u)
  })
  return g
}
function exchange() {
  const { g, v, line, light } = builder()
  const top = v(400, 104),
    bottom = v(400, 342)
  line(v(80, 84, true), top)
  line(top, v(720, 84, true))
  line(v(80, 362, true), bottom)
  line(bottom, v(720, 362, true))
  light(top, bottom)
  return g
}
export const atlas = [
  { name: 'Photon exchange', graph: exchange() },
  { name: 'Self-energy', graph: openChain(2, [[0, 1, -160]]) },
  { name: 'Vacuum polarization', graph: bubble() },
  { name: 'Vertex correction', graph: openChain(3, [[0, 2, -170]], true) },
  {
    name: 'Nested loops',
    graph: openChain(4, [
      [0, 3, -195],
      [1, 2, -93],
    ]),
  },
  {
    name: 'Overlapping loops',
    graph: openChain(4, [
      [0, 2, -172],
      [1, 3, -172],
    ]),
  },
  { name: 'Polarization insertion', graph: bubble(true) },
  { name: 'Light by light', graph: box() },
  {
    name: 'Three-loop rainbow',
    graph: openChain(6, [
      [0, 5, -208],
      [1, 4, -150],
      [2, 3, -80],
    ]),
  },
  {
    name: 'Three-loop crossed',
    graph: openChain(6, [
      [0, 3, -175],
      [1, 4, -175],
      [2, 5, -175],
    ]),
  },
  {
    name: 'Four-loop rainbow',
    graph: openChain(8, [
      [0, 7, -210],
      [1, 6, -162],
      [2, 5, -112],
      [3, 4, -62],
    ]),
  },
  {
    name: 'Four-loop mixed',
    graph: openChain(8, [
      [0, 5, -188],
      [1, 4, -120],
      [2, 7, -188],
      [3, 6, 104],
    ]),
  },
]
