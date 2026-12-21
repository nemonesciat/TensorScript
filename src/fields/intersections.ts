import { eversionPoint, eversionStage, type Point } from './eversion.ts'

type Material = { lon: number; lat: number }
export type Crossing = { point: Point; first: Material; second: Material; gap: number }
const pi = Math.PI
// h = 2 sin(latitude) / cos²(latitude). Invert without subtractive cancellation.
function chart(phi: number, h: number) {
  const v = Math.asin(h / (1 + Math.hypot(1, h)))
  return { lon: (Math.atan2(Math.sin(phi), Math.cos(phi)) * 180) / pi, lat: (v * 180) / pi }
}
export function intersections(time: number, steps = 192) {
  const stage = eversionStage(time),
    { t, p, qt } = stage
  if (!Number.isInteger(steps) || steps < 16 || steps > 1024)
    throw Error('Use 16 to 1024 samples per arc.')
  const arcs: Crossing[][] = []
  if (!p) return arcs
  function sample(first: Material, second: Material) {
    const at = ({ lon, lat }: Material) => eversionPoint(stage, (lon * pi) / 180, (lat * pi) / 180)
    const point = at(first),
      b = at(second)
    return { first, second, point, gap: Math.hypot(...point.map((x, i) => x - b[i])) }
  }
  // Before inversion the surface is ruled. For longitudes m ± d, equate
  // horizontal coordinates to obtain h± = p cos(2m) ± tan(d)(p sin(2m)−t).
  // Equating heights then gives cos²(d). Each open interval is sampled
  // separately to avoid bridging missing branches at a singular parameter.
  for (const sign of [-1, 1]) {
    const limit = sign * t > 0 ? Math.abs(t) / p : Math.abs(qt)
    if (limit >= 1) continue
    const half = Math.acos(limit) / 2
    for (const offset of [0, pi]) {
      const arc: Crossing[] = []
      for (let i = 0; i <= steps; i++) {
        const m =
          offset + (sign * pi) / 4 + half * Math.sin(pi * ((i + 0.01) / (steps + 0.02) - 0.5))
        const s = Math.sin(2 * m),
          c = ((p * s - t) * (s + qt)) / (2 * p - t * s)
        if (!(c > 0 && c < 1)) continue
        const d = Math.acos(Math.sqrt(c)),
          h = p * Math.cos(2 * m),
          k = Math.sqrt((1 - c) / c) * (p * s - t)
        const x = sample(chart(m + d, h + k), chart(m - d, h - k))
        if (x.gap < 1e-6) arc.push(x)
      }
      if (arc.length) arcs.push(arc)
    }
  }
  // At halfway the parallel, coincident rulings are separate solutions.
  if (t === 0)
    for (const axis of [0, 1]) {
      const arc: Crossing[] = []
      for (let i = 0; i <= steps; i++) {
        const h = Math.tan(pi * ((i + 0.01) / (steps + 0.02) - 0.5)),
          m = (axis * pi) / 2,
          k = axis ? 1 : -1
        arc.push(sample(chart(m, k + h), chart(m + pi, k - h)))
      }
      arcs.push(arc)
    }
  return arcs
}
