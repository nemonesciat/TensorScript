import { jet } from './jets.ts'
import { radialAlgebra } from './radial.ts'
export const isSpacetime = (source: string) => /^\s*spacetime\s+/m.test(source)

function bounded(raw: string, min: number, max: number) {
  const v = Number(raw)
  if (!raw.trim() || !Number.isFinite(v) || v < min || v > max)
    throw Error('Expected a number from ' + min + ' to ' + max)
  return v
}
export function spacetimePlan(source: string) {
  const lines = source
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean)
  const name = /^spacetime\s+([a-zA-Z]\w*)$/.exec(lines[0])?.[1],
    formula = /^F\s*=\s*(.+)$/.exec(lines[1])?.[1]
  if (!name || !formula) throw Error('Start with spacetime Name then F = …')
  if (lines.length === 3 && lines[2] === 'derive curvature')
    return { name, formula, symbolic: radialAlgebra(formula), launch: null }
  const m = /^mass\s*=\s*(.+)$/.exec(lines[2]),
    l = /^launch\s*=\s*(light|massive)\((.+)\)$/.exec(lines[3]),
    t = /^trace\s*=\s*geodesic\(([^,]+),([^,]+)\)$/.exec(lines[4])
  if (lines.length !== 5 || !m || !l || !t)
    throw Error('Expected mass, launch and trace lines or derive curvature.')
  const massive = l[1] === 'massive',
    args = l[2].split(',')
  if (args.length !== (massive ? 3 : 2))
    throw Error('Use light(radius,angle) or massive(radius,angle,speed).')
  const launch = {
    mass: bounded(m[1], 0, 3),
    massive,
    radius: bounded(args[0], 0.1, 40),
    angle: bounded(args[1], 0, 180),
    speed: massive ? bounded(args[2], 0, 0.999) : 1,
    duration: bounded(t[1], 0.1, 240),
    steps: bounded(t[2], 40, 3000),
  }
  if (!Number.isInteger(launch.steps)) throw Error('Use a whole step count.')
  return { name, formula, symbolic: radialAlgebra(formula, false), launch }
}

export function metricAt(formula: string, mass: number, r: number) {
  if (!(r > 0)) throw Error('Use positive radius.')
  const {
    v: f,
    d: [first],
    h: [second],
  } = jet(formula, ['r', 'M'], [r, mass])
  const kretschmann = second ** 2 + 4 * (first / r) ** 2 + 4 * ((1 - f) / r ** 2) ** 2
  if (!Number.isFinite(kretschmann)) throw Error('Curvature overflow.')
  return { f, first, second, kretschmann }
}

// Future null directions (dr, dTime). No division at F=0 or F=2.
export function radialCone(f: number, ingoing: boolean) {
  return ingoing
    ? [
        [-1, 1],
        [f, 2 - f],
      ]
    : f > 0
      ? [
          [-f, 1],
          [f, 1],
        ]
      : []
}

export function spacetime(source: string) {
  const plan = spacetimePlan(source)
  const a = plan.launch
  if (!a) return { ...plan, orbit: null }
  const metric = (r: number) => metricAt(plan.formula, a.mass, r)
  const f0 = metric(a.radius).f
  if (f0 <= 0.002) throw Error('Launch outside the static cutoff. Increase radius or reduce mass.')
  const gamma = a.massive ? 1 / Math.sqrt(1 - a.speed ** 2) : 1,
    eps = a.massive ? 1 : 0,
    angle = (a.angle * Math.PI) / 180
  const E = Math.sqrt(f0) * gamma,
    L = a.angle === 180 ? 0 : a.radius * gamma * a.speed * Math.sin(angle)
  const h = a.duration / a.steps
  let state = [a.radius, a.angle === 90 ? 0 : E * a.speed * Math.cos(angle), 0, 0]
  const samples = []
  let drift = 0,
    stop = 'Duration reached'
  function at(r: number) {
    if (r <= 0.03 || r > 200) throw Error('Radius limit')
    const local = metric(r)
    if (local.f <= 0.002) throw Error('Static chart cutoff')
    return local
  }
  // Second-order radial equation retains turning points without a square-root branch.
  function rates([r, u]: number[]) {
    const { f, first } = at(r)
    return [u, (-first * (eps + (L / r) ** 2)) / 2 + (f * L ** 2) / r ** 3, L / r ** 2, E / f]
  }
  const shift = (k: number[], dt: number) => state.map((x, i) => x + dt * k[i])
  try {
    for (let i = 0; i <= a.steps; i++) {
      const [r, u, phi, t] = state,
        local = at(r)
      const residual = Math.abs(u * u + local.f * (eps + (L / r) ** 2) - E * E)
      if (![r, u, phi, t, residual].every(Number.isFinite) || residual > 1e-4 * Math.max(1, E * E))
        throw Error('Energy drift limit. Shorten duration or increase steps.')
      drift = Math.max(drift, residual)
      samples.push({ lambda: i * h, r, u, phi, t, ...local })
      if (i === a.steps) break
      const b = rates(state),
        c = rates(shift(b, h / 2)),
        d = rates(shift(c, h / 2)),
        e = rates(shift(d, h))
      state = shift(
        b.map((v, j) => v + 2 * c[j] + 2 * d[j] + e[j]),
        h / 6,
      )
      if (Math.abs(state[0] - r) > 0.25 * r) throw Error('Radial step too large. Increase steps.')
    }
  } catch (error) {
    if (!(error instanceof Error) || !samples.length) throw error
    stop = error.message
  }
  return { ...plan, orbit: { samples, stop, drift, E, L } }
}
