// Oriented, amputated, one-flavour QED graphs. Coordinates are presentation data.
export const particles = ['fermion', 'photon', 'gluon', 'scalar'] as const
export type Particle = (typeof particles)[number]
export type Point = { x: number; y: number; z: number; leg: boolean }
export type Edge = { a: number; b: number; type: Particle; bend: number }
export type Graph = { points: Point[]; edges: Edge[] }
export function readGraph(source: string): Graph {
  if (source.length > 32768) throw Error('Diagram exceeds 32 KiB.')
  const points: Point[] = [],
    edges: Edge[] = []
  const rows = source
    .split('\n')
    .map((s) => s.split('#')[0].trim())
    .filter(Boolean)
  if (rows.shift() !== 'qed 1') throw Error('Start with qed 1.')
  for (const row of rows) {
    const [op, ...args] = row.split(/\s+/)
    const [x, y, z] = args.map(Number)
    if (args.length !== 3 || ![x, y, z].every((v) => Number.isFinite(v) && Math.abs(v) <= 5000))
      throw Error('Expected three finite numbers in ' + row)
    if (op === 'vertex' || op === 'leg') points.push({ x, y, z, leg: op === 'leg' })
    else if (
      particles.includes(op as Particle) &&
      [x, y].every((k) => Number.isInteger(k) && k >= 1 && k <= points.length) &&
      x !== y
    )
      edges.push({ a: x - 1, b: y - 1, type: op as Particle, bend: z })
    else throw Error('Use two distinct existing endpoints in ' + row)
  }
  if (points.length > 64 || edges.length > 96) throw Error('Limit of 64 points and 96 lines.')
  return { points, edges }
}
export function graphSource(g: Graph) {
  return [
    'qed 1',
    ...g.points.map((p) => [p.leg ? 'leg' : 'vertex', p.x, p.y, p.z].join(' ')),
    ...g.edges.map((e) => [e.type, e.a + 1, e.b + 1, e.bend].join(' ')),
  ].join('\n')
}
type Flow = Record<string, number>
function add(dest: Flow, src: Flow, sign: number) {
  for (const [k, v] of Object.entries(src)) {
    dest[k] = (dest[k] ?? 0) + v * sign
    if (!dest[k]) delete dest[k]
  }
}
export function momentum(flow: Flow) {
  return (
    Object.entries(flow)
      .map(
        ([k, v], i) =>
          (v < 0 ? '-' : i ? '+' : '') + (Math.abs(v) === 1 ? '' : Math.abs(v) + '*') + k,
      )
      .join('') || '0'
  )
}
const other = (e: Edge, u: number) => (e.a === u ? e.b : e.a)
// External p's enter the graph. Solve the tree from leaves to root after assigning chords.
function route(
  g: Graph,
  vertices: number[],
  internal: number[],
  external: number[],
  inc: number[][],
) {
  const flow: Flow[] = g.edges.map(() => ({})),
    balance: Flow[] = g.points.map(() => ({}))
  const tree = new Set<number>(),
    parent = new Map<number, number>(),
    order = [vertices[0]]
  const seen = new Set(order)
  for (const u of order)
    for (const j of inc[u]) {
      const v = other(g.edges[j], u)
      if (!g.points[v].leg && !seen.has(v)) {
        seen.add(v)
        order.push(v)
        parent.set(v, j)
        tree.add(j)
      }
    }
  const chords = internal.filter((i) => !tree.has(i))
  function assign(j: number, q: Flow, sign = 1) {
    const { a, b } = g.edges[j]
    add(flow[j], q, sign)
    add(balance[a], flow[j], -1)
    add(balance[b], flow[j], 1)
  }
  const total: Flow = {}
  external.forEach((j, i) => {
    const q: Flow = {}
    if (i === external.length - 1) add(q, total, -1)
    else {
      q['p' + (i + 1)] = 1
      add(total, q, 1)
    }
    assign(j, q, g.points[g.edges[j].a].leg ? 1 : -1)
  })
  chords.forEach((j, i) => assign(j, { ['k' + (i + 1)]: 1 }))
  for (const u of order.slice(1).reverse()) {
    const j = parent.get(u)!
    assign(j, balance[u], g.edges[j].a === u ? 1 : -1)
  }
  if (vertices.some((v) => Object.keys(balance[v]).length)) throw Error('Momentum imbalance.')
  return { flow, chords, external, tree: [...tree] }
}
// Incoming fermion, outgoing fermion and photon define three distinct ports.
// Rooting at a labelled leg fixes the entire connected graph. Thus S=1.
// Minimizing over all external roots forgets leg labels, but keeps fermion flow.
function topology(g: Graph, inc: number[][], legs: number[], labelled: boolean) {
  const keys = legs.map((root) => {
    const order = [root],
      seen = new Map([[root, 0]]),
      rows: string[] = []
    for (const v of order) {
      const ports = inc[v]
        .map((j) => {
          const e = g.edges[j]
          return { v: other(e, v), p: e.type === 'photon' ? 'P' : e.a === v ? 'O' : 'I' }
        })
        .sort((a, b) => (a.p < b.p ? -1 : 1))
      rows.push(
        (labelled && g.points[v].leg ? 'L' + legs.indexOf(v) : '') +
          ports
            .map((p) => {
              if (!seen.has(p.v)) {
                seen.set(p.v, order.length)
                order.push(p.v)
              }
              return p.p + seen.get(p.v)
            })
            .join(''),
      )
    }
    return rows.join('/')
  })
  return keys.sort()[0]
}
export function analyze(input: Graph) {
  const g = readGraph(graphSource(input)),
    { points, edges } = g
  const vertices = points.flatMap((p, i) => (p.leg ? [] : [i])),
    legs = points.flatMap((p, i) => (p.leg ? [i] : []))
  const inc = points.map((_, i) => edges.flatMap((e, j) => (e.a === i || e.b === i ? [j] : [])))
  const unseen = new Set(points.map((_, i) => i))
  let components = 0
  while (unseen.size) {
    const stack = [...unseen].slice(0, 1)
    components++
    while (stack.length) {
      const u = stack.pop()!
      if (unseen.delete(u)) for (const j of inc[u]) stack.push(other(edges[j], u))
    }
  }
  const loops = edges.length - points.length + components
  const problems: string[] = []
  if (components !== 1) problems.push('Connect the diagram into one component.')
  if (!vertices.length || legs.length < 2)
    problems.push('Add an interaction and at least two external legs.')
  for (const v of legs)
    if (inc[v].length !== 1 || points[other(edges[inc[v][0]], v)].leg)
      problems.push('Leg ' + (v + 1) + ' needs one line to an interaction.')
  for (const v of vertices) {
    const lines = inc[v].map((j) => edges[j]),
      f = lines.filter((e) => e.type === 'fermion')
    if (
      lines.length !== 3 ||
      lines.filter((e) => e.type === 'photon').length !== 1 ||
      f.length !== 2 ||
      f.filter((e) => e.a === v).length !== 1
    )
      problems.push('V' + (v + 1) + ' needs one fermion in, one out and one photon.')
  }
  const base = { loops, components, vertices, legs, problems }
  if (problems.length) return { ...base, qed: null }
  const external = legs.map((v) => inc[v][0]),
    internal = edges.map((_, j) => j).filter((j) => !external.includes(j))
  const routing = route(g, vertices, internal, external, inc)
  const q = (j: number) => momentum(routing.flow[j])
  const visited = new Set<number>(),
    chains: string[] = [],
    traces: string[] = []
  const tensors: string[] = []
  function chain(start: number, closed: boolean) {
    const factors: string[] = []
    let v = start
    while (!points[v].leg && !visited.has(v)) {
      visited.add(v)
      const i = inc[v].find((j) => edges[j].type === 'fermion' && edges[j].b === v)!
      const j = inc[v].find((j) => edges[j].type === 'fermion' && edges[j].a === v)!
      factors.unshift('γ^μ' + (v + 1))
      tensors.push('γ^μ' + (v + 1) + '[a' + (j + 1) + ',b' + (i + 1) + ']')
      v = edges[j].b
      if (!points[v].leg) {
        factors.unshift('S(' + q(j) + ')')
        tensors.push('S(' + q(j) + ')[b' + (j + 1) + ',a' + (j + 1) + ']')
      }
    }
    if (closed) traces.push('tr(' + factors.join(' ') + ')')
    else chains.push('[' + factors.join(' ') + ']')
  }
  for (const j of external)
    if (edges[j].type === 'fermion' && points[edges[j].a].leg) chain(edges[j].b, false)
  for (const v of vertices) if (!visited.has(v)) chain(v, true)
  const photons = internal
    .filter((j) => edges[j].type === 'photon')
    .map((j) => 'D_μ' + (edges[j].a + 1) + 'μ' + (edges[j].b + 1) + '(' + q(j) + ')')
  const measures = routing.chords.map((_, i) => '∫ d⁴k' + (i + 1) + '/(2π)⁴')
  const amplitude = [
    traces.length % 2 ? '−' : '',
    '(−ie)^' + vertices.length,
    ...measures,
    ...photons,
    ...chains,
    ...traces,
  ]
    .filter(Boolean)
    .join(' ')
  const polarization =
    vertices.length === 2 && legs.length === 2 && external.every((j) => edges[j].type === 'photon')
  return {
    ...base,
    qed: {
      routing,
      coupling: vertices.length,
      fermionLoops: traces.length,
      symmetry: 1,
      key: topology(g, inc, legs, false),
      labelled: topology(g, inc, legs, true),
      amplitude,
      tensors: [...photons, ...tensors],
      polarization,
    },
  }
}
// Four-dimensional Dirac trace divided into metric pairings, with tr(1)=4.
export function gammaTrace(labels: string[]): string {
  if (labels.length > 8) throw Error('At most eight gamma matrices.')
  if (labels.length % 2) return '0'
  function pairs(xs: string[]): string[] {
    if (!xs.length) return ['+4']
    return xs
      .slice(1)
      .flatMap((b, j) =>
        pairs(xs.slice(1).filter((_, i) => i !== j)).map(
          (term) =>
            ((j % 2 === 0) === (term[0] === '+') ? '+' : '-') +
            term.slice(1) +
            ' η(' +
            xs[0] +
            ',' +
            b +
            ')',
        ),
      )
  }
  return pairs(labels).join(' ').replace(/^\+/, '')
}
// Positive, on-shell subtracted spacelike running-coupling correction for one unit-charge species.
export function vacuumShift(ratio: number, n = 256) {
  if (!(ratio >= 0 && ratio <= 1e6) || !Number.isInteger(n) || n < 2 || n > 32768 || n % 2)
    throw Error('Use 0 ≤ Q²/m² ≤ 10⁶ and an even subdivision count.')
  let sum = 0
  for (let i = 1; i < n; i++) {
    const x = i / n,
      w = x * (1 - x)
    sum += (i % 2 ? 4 : 2) * w * Math.log1p(ratio * w)
  }
  return (2 * sum) / (137.035999 * Math.PI * 3 * n)
}
