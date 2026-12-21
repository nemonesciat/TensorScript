import { gram } from './measure.ts'
import { tensor, type Frame } from './slots.ts'

// Bednorz & Bednorz, arXiv:1711.10466, equations 4, 7–8, 12 and 15.
// n=2, omega=2, eta=beta=1. Reverse the path so the initial normal points out.
const limit = 1.5
const rad = Math.PI / 180
function range(v: number, min: number, max: number) {
  if (!Number.isFinite(v) || v < min || v > max)
    throw Error('Expected a number from ' + min + ' to ' + max + '.')
  return v
}
export function eversionStage(time: number) {
  const s = range(time, 0, 1) * 10 - 5,
    u = Math.abs(s)
  const ramp = (start: number) => Math.min(1, Math.max(0, u - start))
  const t = -limit * Math.max(-1, Math.min(1, s / 2))
  const xi = 1 - ramp(3)
  return {
    time,
    t,
    xi,
    root: 0.45 * xi,
    lambda: 1 - ramp(4),
    p: 1 - ramp(2),
    qt: -Math.sign(s) * ramp(2),
    phase:
      u >= 4
        ? 'Round sphere ↔ twist'
        : u >= 3
          ? 'Inversion'
          : u >= 2
            ? 'Unfolding'
            : s === 0
              ? 'Four sheets meet'
              : 'Ruled surface',
  }
}
type Stage = ReturnType<typeof eversionStage>
export type Point = [number, number, number]
const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
function combine(a: Point, b: Point, x: number, y: number): Point {
  return [a[0] * x + b[0] * y, a[1] * x + b[1] * y, a[2] * x + b[2] * y]
}
export function eversionPoint(stage: Stage, longitude: number, latitude: number): Point {
  const { t, lambda: l, xi, root, p, qt } = stage
  const c = Math.cos(latitude),
    v = Math.sin(latitude),
    C = Math.cos(longitude),
    S = Math.sin(longitude)
  // Multiply x,y by cos² and z by cos⁴ before inversion to include the pole limits.
  const b = c * c,
    h = 2 * v,
    w = t * (1 - l + l * b)
  const x = w * C + (p * b - l * h) * S,
    y = w * S + (p * b + l * h) * C
  const z =
    l * b * (h * (2 * S * C - qt) - (t / 2) * b * (C * C - S * S)) -
    (1 - l) * t * Math.sqrt(limit) * v
  const rho = x * x + y * y,
    d = xi * b * b + rho,
    k = c * Math.sqrt(Math.sqrt(d)),
    a = root * root * k * k,
    den = a + rho
  const e = (2 * root * z) / d,
    scale = (Math.sqrt(limit) * k * Math.exp(e)) / den
  const height =
    root === 0
      ? -z / d
      : (((a - rho) * Math.expm1(e)) / (2 * root) + (root * (k * k - rho)) / (1 + root * root)) /
        den
  return [x * scale, y * scale, Math.sqrt(limit) * height]
}
const xyz: Frame = { name: 'Ambient', coordinates: ['x', 'y', 'z'], orientation: 1 }
const slot = { frame: xyz, dual: true }
const euclidean = tensor([slot, slot], [1, 0, 0, 0, 1, 0, 0, 0, 1])
export function eversionProbe(stage: Stage, lon: number, lat: number, a = 1, b = 0) {
  const u = range(lon, -180, 180) * rad,
    v = range(lat, -89.9, 89.9) * rad,
    eps = 1e-5
  range(a, -10, 10)
  range(b, -10, 10)
  const point = eversionPoint(stage, u, v)
  function derivative(x: number, y: number) {
    const s = 1 / (2 * eps)
    return combine(eversionPoint(stage, u + x, v + y), eversionPoint(stage, u - x, v - y), s, -s)
  }
  const east = derivative(eps, 0).map((x) => x / Math.cos(v)) as Point,
    north = derivative(0, eps)
  const { entries, det } = gram(
    euclidean,
    [east, north].map((data) => tensor([{ frame: xyz, dual: false }], data)),
  )
  const area = Math.sqrt(Math.max(0, det))
  const normal: Point = [0, 1, 2].map((i) => {
    const j = (i + 1) % 3,
      k = (i + 2) % 3
    return area ? (east[j] * north[k] - east[k] * north[j]) / area : 0
  }) as Point
  const vector = combine(east, north, a, b)
  const dyad = vector.flatMap((x) => vector.map((y) => x * y))
  return {
    point,
    east,
    north,
    normal,
    metric: entries,
    det,
    area,
    vector,
    dyad,
    norm2: dot(vector, vector),
    alignment: dot(point, normal),
  }
}
export const isTopology = (s: string) => /^\s*topology\s+/m.test(s)
export function topologyPlan(source: string) {
  const lines = source
    .trim()
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
  const name = /^topology\s+([A-Za-z]\w*)$/.exec(lines[0])?.[1]
  function args(i: number, key: string, n: number) {
    const match = /^(\w+)\s*=\s*(\w+)\(([^()]*)\)$/.exec(lines[i])
    if (!match || match[1] !== ['', 'surface', 'point', 'v'][i] || match[2] !== key)
      throw Error('Expected ' + key + ' on line ' + (i + 1))
    const xs = match[3].split(',')
    if (xs.length !== n || xs.some((x) => !x.trim()))
      throw Error('Expected ' + n + ' numbers in ' + key)
    return xs.map(Number)
  }
  if (!name || lines.length !== 4) throw Error('Use topology Name, surface, point and v.')
  const [time] = args(1, 'eversion', 1),
    [lon, lat] = args(2, 'probe', 2),
    [a, b] = args(3, 'tangent', 2)
  return {
    name,
    time: range(time, 0, 1),
    lon: range(lon, -180, 180),
    lat: range(lat, -89.9, 89.9),
    a: range(a, -10, 10),
    b: range(b, -10, 10),
  }
}
export function topology(source: string) {
  const { time, lon, lat, a, b } = topologyPlan(source),
    stage = eversionStage(time)
  return { stage, ...eversionProbe(stage, lon, lat, a, b) }
}
