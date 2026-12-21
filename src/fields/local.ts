import { eversionPoint, eversionProbe, eversionStage, type Point } from './eversion.ts'
import { intersections } from './intersections.ts'
import { jet } from './jets.ts'

export const isLocal = (s: string) => /^\s*local\s+[A-Za-z]\w*\s*$/m.test(s)
function number(s: string, limit: number) {
  const n = Number(s)
  if (!s.trim() || !Number.isFinite(n) || Math.abs(n) > limit)
    throw Error('Expected a finite coordinate within ±' + limit)
  return n
}
export function localPlan(source: string) {
  const lines = source
    .trim()
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean)
  const name = /^local\s+([A-Za-z]\w*)$/.exec(lines[0])?.[1],
    map = /^map\s*=\s*(field|eversion)\((.+)\)$/.exec(lines[1]),
    point = /^point\s*=\s*probe\(([^,]+),([^,]+)\)$/.exec(lines[2]),
    radius = /^radius\s*=\s*(.+)$/.exec(lines[3])
  if (lines.length !== 4 || !name || !map || !point || !radius)
    throw Error('Use local Name, map, point and radius.')
  const r = number(radius[1], 1)
  if (r < 0.0001) throw Error('Use radius 0.0001 to 1.')
  const sphere = map[1] === 'eversion'
  const x = number(point[1], sphere ? 180 : 1000),
    y = number(point[2], sphere ? 89.9 : 1000)
  if (sphere) {
    const time = number(map[2], 1)
    eversionStage(time)
    return { name, x, y, r, time, formula: null }
  }
  const formula = map[2].split(';').map((s) => s.trim())
  if (formula.length !== 3 || formula.some((f) => !f || f.length > 160))
    throw Error('Use field(X;Y;Z) with three expressions of x,y up to 160 characters each.')
  formula.forEach((f) => jet(f, ['x', 'y'], [x, y]))
  return { name, x, y, r, time: null, formula }
}
type Plan = ReturnType<typeof localPlan>
const abs = (a: Point) => Math.hypot(...a)
export function patch(
  center: Point,
  u: Point,
  v: Point,
  r: number,
  at: (dx: number, dy: number) => Point,
) {
  const cross: Point = [
    u[1] * v[2] - u[2] * v[1],
    u[2] * v[0] - u[0] * v[2],
    u[0] * v[1] - u[1] * v[0],
  ]
  const area = abs(cross),
    a = abs(u),
    b = abs(v),
    dot = u.reduce((s, x, i) => s + x * v[i], 0)
  const max = Math.sqrt((a * a + b * b + Math.hypot(a * a - b * b, 2 * dot)) / 2),
    min = max ? area / max : 0
  const grid: Point[][] = []
  let error = 0
  for (let j = -6; j <= 6; j++) {
    const row: Point[] = []
    for (let i = -6; i <= 6; i++) {
      const x = (r * i) / 6,
        y = (r * j) / 6,
        p = at(x, y)
      const delta = p.map((z, k) => z - center[k]) as Point
      row.push(delta)
      error = Math.max(error, abs(delta.map((z, k) => z - x * u[k] - y * v[k]) as Point))
    }
    grid.push(row)
  }
  if (![area * area, max, min, error].every(Number.isFinite)) throw Error('Neighborhood overflow.')
  return {
    center,
    u,
    v,
    area,
    det: area * area,
    max,
    min,
    rank: max === 0 ? 0 : min <= max * 1e-8 ? 1 : 2,
    error,
    grid,
    r,
  }
}
export function surfacePatch(time: number, lon: number, lat: number, r: number) {
  if (!(r >= 0.0001 && r <= 1)) throw Error('Invalid patch radius.')
  const stage = eversionStage(time),
    { point, east, north } = eversionProbe(stage, lon, lat)
  const u = (lon * Math.PI) / 180,
    v = (lat * Math.PI) / 180
  // Exponential coordinates on the reference unit sphere avoid the polar chart seam.
  return patch(point, east, north, r, (x, y) => {
    const d = Math.hypot(x, y),
      k = d ? Math.sin(d) / d : 1
    const X = Math.cos(d) * Math.cos(v) - k * y * Math.sin(v),
      Y = k * x,
      Z = Math.cos(d) * Math.sin(v) + k * y * Math.cos(v)
    return eversionPoint(stage, u + Math.atan2(Y, X), Math.atan2(Z, Math.hypot(X, Y)))
  })
}
export function fieldPatch(formula: string[], x: number, y: number, r: number) {
  const evaluate = (x: number, y: number) => formula.map((f) => jet(f, ['x', 'y'], [x, y]))
  const jets = evaluate(x, y)
  return patch(
    jets.map((j) => j.v) as Point,
    jets.map((j) => j.d[0]) as Point,
    jets.map((j) => j.d[1]) as Point,
    r,
    (a, b) => evaluate(x + a, y + b).map((j) => j.v) as Point,
  )
}
export function localStudy(source: string) {
  const { formula, x, y, r, time }: Plan = localPlan(source)
  if (formula) return { patch: fieldPatch(formula, x, y, r), arcs: [] }
  return { patch: surfacePatch(time!, x, y, r), arcs: intersections(time!) }
}
