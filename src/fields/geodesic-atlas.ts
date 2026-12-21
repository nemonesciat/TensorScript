import { sphereFrame } from './neighborhood.ts'

const pi = Math.PI,
  tau = 2 * pi,
  identity = [1, 0, 0, 1]
export const wrapAngle = (a: number) => a - tau * Math.floor((a + pi) / tau)
export type AtlasPlan = {
  name: string
  surface: 'sphere' | 'torus'
  centers: number[][]
  probe: number[]
  radius: number
  seams: string[]
  tensor: number[]
  target: number[] | null
}
export const isGeodesicAtlas = (s: string) => /^\s*geodesicAtlas\s+/m.test(s)
export function atlasSource(p: AtlasPlan) {
  return [
    'geodesicAtlas ' + p.name,
    'surface = ' + p.surface,
    ...p.centers.map((c, i) => 'ABC'[i] + ' = ' + c.join(',')),
    'probe = ' + p.probe.join(','),
    'radius = ' + p.radius,
    'seams = ' + (p.seams.join(',') || 'none'),
    'tensor = ' + p.tensor.join(','),
    'target = ' + (p.target?.join(',') ?? 'auto'),
  ].join('\n')
}
export function atlasPlan(source: string): AtlasPlan {
  const lines = source
    .trim()
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
  const name = /^geodesicAtlas\s+([A-Za-z]\w*)$/.exec(lines.shift() ?? '')?.[1]
  const entries = new Map<string, string>()
  for (const line of lines) {
    const m = /^(surface|A|B|C|probe|radius|seams|tensor|target)\s*=\s*(.+)$/.exec(line)
    if (!m || entries.has(m[1])) throw Error('Invalid or duplicate atlas setting: ' + line)
    entries.set(m[1], m[2])
  }
  if (!name || entries.size !== 9) throw Error('Use geodesicAtlas Name and nine settings.')
  const get = (key: string) => entries.get(key)!
  const surface = get('surface')
  if (surface !== 'sphere' && surface !== 'torus') throw Error('Use sphere or torus.')
  function numbers(key: string, n: number) {
    const parts = get(key)
      .split(',')
      .map((x) => x.trim())
    if (parts.length !== n || parts.some((x) => !x || !Number.isFinite(+x) || Math.abs(+x) > 1e6))
      throw Error('Expected ' + n + ' finite numbers within ±10⁶ for ' + key)
    const a = parts.map(Number)
    if (n === 2 && (Math.abs(a[0]) > pi || Math.abs(a[1]) > (surface === 'sphere' ? pi / 2 : pi)))
      throw Error('Coordinates outside the fundamental rectangle (radians).')
    return a
  }
  const radius = numbers('radius', 1)[0]
  if (radius <= 0 || radius > pi) throw Error('Use a chart radius in (0, π].')
  const seams =
    get('seams') === 'none'
      ? []
      : get('seams')
          .split(',')
          .map((x) => x.trim())
  if (seams.some((s) => !['AB', 'BC', 'AC'].includes(s)) || new Set(seams).size !== seams.length)
    throw Error('List AB, BC, AC once each or use none.')
  return {
    name,
    surface,
    centers: ['A', 'B', 'C'].map((k) => numbers(k, 2)),
    probe: numbers('probe', 2),
    radius,
    seams,
    tensor: numbers('tensor', 4),
    target: get('target') === 'auto' ? null : numbers('target', 4),
  }
}
const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0)
const det = ([a, b, c, d]: number[]) => a * d - b * c
const trace = (m: number[]) => m[0] + m[3]
function inv(m: number[]) {
  const [a, b, c, d] = m
  if (Math.abs(det(m)) < 1e-8) throw Error('Ill-conditioned transition.')
  return [d, -b, -c, a].map((x) => x / det(m))
}
function mul([a, b, c, d]: number[], [e, f, g, h]: number[]) {
  return [a * e + b * g, a * f + b * h, c * e + d * g, c * f + d * h]
}
const residual = (a: number[], b: number[]) => Math.max(...a.map((x, i) => Math.abs(x - b[i])))
export function chartDistance(surface: AtlasPlan['surface'], [x, y]: number[], [u, v]: number[]) {
  return surface === 'torus'
    ? Math.hypot(wrapAngle(x - u), wrapAngle(y - v))
    : Math.atan2(
        Math.hypot(
          Math.cos(v) * Math.sin(u - x),
          Math.cos(y) * Math.sin(v) - Math.sin(y) * Math.cos(v) * Math.cos(u - x),
        ),
        Math.sin(y) * Math.sin(v) + Math.cos(y) * Math.cos(v) * Math.cos(u - x),
      )
}
// Columns of d exp in the same orthonormal frame at the probe.
// Radial derivative has length one, transverse derivative has length sin(r)/r.
function observe(p: AtlasPlan, center: number[]) {
  if (p.surface === 'torus') {
    const d = p.probe.map((x, i) => wrapAngle(x - center[i]))
    let paths: number[][] = [[]]
    for (const x of d)
      paths = paths.flatMap((v) =>
        (Math.abs(Math.abs(x) - pi) < 1e-10 ? [pi, -pi] : [x]).map((a) => [...v, a]),
      )
    return {
      distance: Math.hypot(...d),
      paths,
      multiplicity: String(paths.length),
      frame: paths.length === 1 ? identity : null,
    }
  }
  const [o, e, n] = sphereFrame(center),
    [q, u, v] = sphereFrame(p.probe)
  const x = dot(q, e),
    y = dot(q, n),
    s = Math.hypot(x, y),
    z = dot(q, o),
    r = Math.atan2(s, z)
  if (s < 1e-10 && z < 0) return { distance: pi, paths: [], multiplicity: 'infinite', frame: null }
  const a = s ? x / s : 1,
    b = s ? y / s : 0
  const radial = o.map((t, i) => -s * t + z * (a * e[i] + b * n[i]))
  const transverse = e.map((t, i) => (-b * t + a * n[i]) * (r ? s / r : 1))
  const frame = [u, v].flatMap((w) => [
    a * dot(w, radial) - b * dot(w, transverse),
    b * dot(w, radial) + a * dot(w, transverse),
  ])
  return {
    distance: r,
    paths: [[a * r, b * r]],
    multiplicity: '1',
    frame: Math.abs(det(frame)) < 1e-8 ? null : frame,
  }
}
export function geodesicAtlas(source: string) {
  const plan = atlasPlan(source)
  const charts = plan.centers.map((c) => {
    const a = observe(plan, c)
    return { ...a, active: a.distance < plan.radius && !!a.frame }
  })
  const transitions: Record<string, number[]> = {}
  for (const edge of plan.seams) {
    const [a, b] = edge.split('').map((k) => charts['ABC'.indexOf(k)])
    if (a.active && b.active) transitions[edge] = mul(inv(b.frame!), a.frame!)
  }
  const { AB, BC, AC } = transitions
  const via = AB && BC ? mul(BC, AB) : null
  const composite = via ?? AC ?? null
  const route = via ? 'A → B → C' : AC ? 'A → C' : null
  const closure = via && AC ? residual(via, AC) : null
  const base = { plan, charts, transitions, route, closure }
  if (!composite) return { ...base, result: null }
  const tensor = mul(mul(composite, plan.tensor), inv(composite))
  const mismatch = plan.target ? residual(plan.target, tensor) : null
  const compatible =
    (closure === null || closure <= 1e-8) && (mismatch === null || mismatch <= 1e-8)
  return {
    ...base,
    result: {
      composite,
      tensor,
      compatible,
      mismatch,
      trace: [trace(plan.tensor), trace(tensor)],
      determinant: [det(plan.tensor), det(tensor)],
    },
  }
}
