import { atlasPlan, chartDistance } from './geodesic-atlas.ts'

const basis = ['I', 'R', 'P', 'RP', 'H', 'RH']
const edges = [
  [0, 1],
  [0, 2],
  [1, 2],
]
export const isGluing = (s: string) => /^\s*glueFields\s+/m.test(s)

// H = (1-z²) I - P, RH = (1-z²) R - RP. Keep the integer
// normal form independent of the floating point sampling procedure.
export function reduceField(s: string) {
  const out = Array.from({ length: 4 }, () => Array(11).fill(0) as number[])
  const used = new Set<number>()
  for (const term of s.trim().split(/\s+/)) {
    const m = /^(I|R|P|RP|H|RH):(-?\d+(?:,-?\d+)*)$/.exec(term)
    if (!m) throw Error('Use terms such as I:1,0,2 R:1 P:-1')
    const j = basis.indexOf(m[1]),
      v = m[2].split(',').map(Number)
    if (used.has(j) || v.length > 9 || v.some((x) => Math.abs(x) > 1000000))
      throw Error('Each generator takes one list of up to nine integers in ±10⁶.')
    used.add(j)
    v.forEach((a, k) => {
      if (j < 4) out[j][k] += a
      else {
        out[j - 4][k] += a
        out[j - 4][k + 2] -= a
        out[j - 2][k] -= a
      }
    })
  }
  return out
}
export function gluingPlan(source: string) {
  const lines = source
    .trim()
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
  const name = /^glueFields\s+([A-Za-z]\w*)$/.exec(lines.shift() ?? '')?.[1]
  const params = new Map<string, string>()
  for (const l of lines) {
    const m = /^(surface|A|B|C|radius|field[ABC]|grid|mode)\s*=\s*(.+)$/.exec(l)
    if (!m || params.has(m[1])) throw Error('Invalid or duplicate field setting: ' + l)
    params.set(m[1], m[2])
  }
  if (!name || params.size !== 10) throw Error('Use glueFields Name and ten settings.')
  const { surface, centers, radius } = atlasPlan(
    [
      'geodesicAtlas ' + name,
      ...['surface', 'A', 'B', 'C', 'radius'].map((k) => k + ' = ' + params.get(k)),
      'probe = 0,0',
      'seams = AB,AC,BC',
      'tensor = 1,0,0,1',
      'target = auto',
    ].join('\n'),
  )
  const fields = ['A', 'B', 'C'].map((k) => params.get('field' + k)!)
  const grid = Number(params.get('grid')),
    mode = params.get('mode')
  if (!Number.isInteger(grid) || grid < 12 || grid > 160 || !['strict', 'blend'].includes(mode!))
    throw Error('Use grid 12–160 and mode strict or blend.')
  return {
    name,
    surface,
    centers,
    radius,
    fields,
    normal: fields.map(reduceField),
    grid,
    mode: mode!,
  }
}
type Plan = ReturnType<typeof gluingPlan>
export function gluingSource(p: Plan) {
  return [
    'glueFields ' + p.name,
    'surface = ' + p.surface,
    ...p.centers.map((c, i) => 'ABC'[i] + ' = ' + c.join(',')),
    'radius = ' + p.radius,
    ...p.fields.map((s, i) => 'field' + 'ABC'[i] + ' = ' + s),
    'mode = ' + p.mode,
    'grid = ' + p.grid,
  ].join('\n')
}
function fieldAt(normal: number[][], z: number) {
  const [a, b, c, d] = normal.map((poly) => poly.reduceRight((s, t) => s * z + t, 0))
  const w = 1 - z * z
  return [a, -b - d * w, b, a + c * w]
}
export function gluingProbe(p: Plan, point: number[]) {
  if (
    point.length !== 2 ||
    !point.every(Number.isFinite) ||
    Math.abs(point[0]) > Math.PI ||
    Math.abs(point[1]) > Math.PI / (p.surface === 'sphere' ? 2 : 1)
  )
    throw Error('Point outside the map.')
  const z = Math.sin(point[1])
  const distances = p.centers.map((c) => chartDistance(p.surface, c, point))
  const values = distances.map((r, i) => (r < p.radius ? fieldAt(p.normal[i], z) : null))
  const gaps = edges.map(([i, j]) => {
    const a = values[i],
      b = values[j]
    return a && b ? Math.max(...a.map((x, k) => Math.abs(x - b[k]))) : null
  })
  const logs = distances.map((r) =>
    r < p.radius ? -(p.radius / (p.radius - r)) / (1 + r / p.radius) : -Infinity,
  )
  const max = Math.max(...logs)
  const raw = logs.map((x) => (x === -Infinity ? 0 : Math.exp(x - max)))
  const sum = raw.reduce((a, b) => a + b, 0),
    weights = raw.map((x) => (sum ? x / sum : 0))
  const blend = sum
    ? [0, 1, 2, 3].map((k) => values.reduce((s, v, i) => s + (v ? v[k] * weights[i] : 0), 0))
    : null
  return { point, values, gaps, weights, blend }
}
export function glueFields(source: string) {
  const plan = gluingPlan(source)
  const pairs = edges.map(([i, j]) => {
    const distance = chartDistance(plan.surface, plan.centers[i], plan.centers[j])
    const margin = 2 * plan.radius - distance
    const relation = Math.abs(margin) < 1e-12 ? 'uncertain' : margin > 0 ? 'overlap' : 'disjoint'
    const difference = plan.normal[i].map((v, k) => v.map((a, l) => a - plan.normal[j][k][l]))
    const equal = difference.every((v) => v.every((x) => x === 0))
    return {
      edge: 'ABC'[i] + 'ABC'[j],
      relation,
      margin,
      equal,
      difference,
      samples: 0,
      maximum: 0,
      witness: null as number[] | null,
    }
  })
  const status = pairs.some((a) => !a.equal && a.relation === 'overlap')
    ? 'conflict'
    : pairs.some((a) => !a.equal && a.relation === 'uncertain')
      ? 'unresolved'
      : 'compatible'
  const width = plan.grid,
    height = plan.surface === 'sphere' ? Math.ceil(width / 2) : width
  let covered = 0,
    triple = 0
  const cells = []
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const point = [
        Math.PI * ((2 * (x + 0.5)) / width - 1),
        (Math.PI * (1 - (2 * (y + 0.5)) / height)) / (plan.surface === 'sphere' ? 2 : 1),
      ]
      const s = gluingProbe(plan, point)
      const mask = s.values.reduce((m, v, i) => (v ? m | (1 << i) : m), 0)
      if (mask) covered++
      if (mask === 7) triple++
      let gap = 0
      s.gaps.forEach((g, i) => {
        if (g === null) return
        const pair = pairs[i]
        pair.samples++
        gap = Math.max(gap, g)
        if (g > pair.maximum) {
          pair.maximum = g
          pair.witness = point
        }
      })
      cells.push({ mask, gap })
    }
  return {
    plan,
    status,
    pairs,
    width,
    height,
    covered,
    triple,
    cells,
    output:
      plan.mode === 'blend'
        ? 'new blended field'
        : status === 'compatible'
          ? 'glued restrictions'
          : null,
  }
}

export function resolvedField(run: ReturnType<typeof glueFields>, point: number[]) {
  if (!run.output) return null
  const p = gluingProbe(run.plan, point)
  return run.plan.mode === 'blend' ? p.blend : (p.values.find((v) => v !== null) ?? null)
}
