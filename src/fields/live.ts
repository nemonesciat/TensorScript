import { inducedMetric, raiseMetric } from './delay.ts'
import { flow } from './flow.ts'
import { relief } from './relief.ts'
import { step } from './feedback.ts'
import { frozenCloud } from './tides.ts'

export type LiveKind = 'scalar' | 'vector' | 'map'
type Lab = {
  title: string
  inputs: LiveKind[]
  ports: string[]
  out: LiveKind
  help: string
  run: (...args: number[][]) => number[]
}
const unit = (clock: number) => Math.max(0, Math.min(1, (clock + 2) / 4))
const diag = (x: number, y: number, z: number) => [x, 0, 0, 0, y, 0, 0, 0, z]
// Cache trajectories, never a caller's output array. Sharing this cache across
// frames avoids restarting a PDE for every timeline sample.
const cache = new Map<string, ReturnType<typeof flow>>()
function ricci(side: number, depth: number, clock: number, slice: number) {
  if (![depth, clock, slice].every(Number.isFinite) || slice < 0 || slice > 1)
    throw Error('Use a fractional slice from 0 to 1.')
  const key = depth + ':' + (side === 0 ? 'parent' : 'cut')
  let data = cache.get(key)
  if (!data) {
    data = flow(
      'flow = neckpinch(' +
        depth +
        ', 128)' +
        (side ? '\ncaps = surgery(flow)\nbranches = continueFlow(caps)' : ''),
    )
    if (cache.size >= 4) cache.delete(cache.keys().next().value!)
    cache.set(key, data)
  }
  const frames = side ? data.branches![side - 1] : data.frames
  const time = unit(clock) * frames.at(-1)!.time
  const hi = frames.findIndex((f) => f.time >= time),
    lo = Math.max(0, hi - 1)
  const a = frames[lo],
    b = frames[hi],
    w = hi ? (time - a.time) / (b.time - a.time) : 0
  const i = Math.round(slice * (a.r.length - 1))
  const radial = a.radial[i] * (1 - w) + b.radial[i] * w,
    tangent = a.tangent[i] * (1 - w) + b.tangent[i] * w
  return diag(2 * radial, radial + tangent, radial + tangent)
}
function flowSpec(side: number, title: string): Lab {
  return {
    title,
    inputs: ['scalar', 'scalar', 'scalar'],
    ports: ['Depth', 'Clock', 'Slice'],
    out: 'map',
    help:
      'Ricci in the axial and two spherical directions. Depth 0.76–0.85' +
      (side ? ' after surgery.' : ' or 0 for round.') +
      ' Clock −2…2, slice 0…1. Grid 128.',
    run: ([d], [t], [s]) => ricci(side, d, t, s),
  }
}
export const labs = new Map<string, Lab>([
  ['flowLab', flowSpec(0, 'Ricci flow')],
  ['leftLab', flowSpec(1, 'Left cap')],
  ['rightLab', flowSpec(2, 'Right cap')],
  [
    'reliefLab',
    {
      title: 'Metric sculptor',
      inputs: ['scalar', 'scalar', 'scalar'],
      ports: ['Height', 'Width', 'Clock'],
      out: 'map',
      help: 'Ricci of a Gaussian hill × flat line at the central ray. Height ±0.4, width 0.55–1.6, clock −2…2.',
      run: ([height], [width], [t]) => {
        const ray = relief([{ x: 0, y: 0, height, width }]).ray(0, 96)
        const k = ray[Math.round(unit(t) * 96)].curvature
        return diag(k, k, 0)
      },
    },
  ],
  [
    'feedbackLab',
    {
      title: 'Paper XIV feedback',
      inputs: ['vector', 'scalar', 'scalar'],
      ports: ['Seed θ,x,y', 'Base', 'Rounds'],
      out: 'vector',
      help: 'Phase and memory after 0–32 integer steps. Base 0 disables the turn, or use 4, 8, 16, 32.',
      run: ([t, x, y], [base], [count]) => {
        if (
          ![0, 4, 8, 16, 32].includes(base) ||
          !Number.isInteger(count) ||
          count < 0 ||
          count > 32
        )
          throw Error('Use base 0, 4, 8, 16 or 32 and 0–32 integer rounds.')
        let s = { t, x, y }
        for (let i = 0; i < count; i++) s = step(s, base)
        return [s.t, s.x, s.y]
      },
    },
  ],
  [
    'cloudLab',
    {
      title: 'Jacobi cloud',
      inputs: ['map', 'vector', 'scalar'],
      ports: ['Ricci', 'Direction', 'Duration'],
      out: 'map',
      help: 'Frozen 3D Ricci sample and normalized direction. Integrate J″ = −TJ from rest for 0–1 time unit. Shorten duration near high curvature.',
      run: (map, v, [time]) => frozenCloud(map, v, time),
    },
  ],
])
for (const [name, kind] of [
  ['delayScalar', 'scalar'],
  ['delayVector', 'vector'],
  ['delayMap', 'map'],
] as const) {
  labs.set(name, {
    title: 'Delay · ' + kind,
    inputs: [kind, kind],
    ports: ['Initial', 'Next'],
    out: kind,
    help: 'Read Initial at tick 0. Afterwards read the previous tick of the named Next wire. All delays update together.',
    run: () => {
      throw Error('Delay requires a replay clock.')
    },
  })
}
labs.set('metricLab', {
  title: 'Induced metric',
  inputs: ['vector', 'scalar'],
  ports: ['State', 'Gain'],
  out: 'map',
  help: 'G = I + gain vvᵀ/(1 + ‖v‖²). Gain 0–4. Zero removes the geometric feedback.',
  run: (v, [gain]) => inducedMetric(v, gain),
})
labs.set('raiseLab', {
  title: 'Metric response',
  inputs: ['map', 'vector'],
  ports: ['Metric', 'Covector'],
  out: 'vector',
  help: 'Solve Gv = α for a positive definite symmetric metric. The vector input supplies covector coefficients in the chosen frame.',
  run: raiseMetric,
})
export const liveExamples = {
  liveLag:
    'Seed = vector(0.2,0.7,0.1)\nStart = metricLab(Seed,0)\nState = delayVector(Seed,Response)\nMetric = metricLab(State,2)\nLag = delayMap(Start,Metric)\nMemory = feedbackLab(State,16,1)\nResponse = raiseLab(Lag,Memory)\nSize = det(Metric)\nSpeed = norm(Response)',
  liveLoop:
    'Seed = vector(0.2,0.7,0.1)\nState = delayVector(Seed,Response)\nMetric = metricLab(State,2)\nMemory = feedbackLab(State,16,1)\nResponse = raiseLab(Metric,Memory)\nSize = det(Metric)\nSpeed = norm(Response)',
  liveFlow: `Clock = scalar(t)
Ricci = flowLab(0.8,Clock,0.5)
Seed = vector(Clock,0.3,0.1)
Heading = feedbackLab(Seed,16,1)
Cloud = cloudLab(Ricci,Heading,0.08)
Volume = det(Cloud)`,
  liveRelief: `Clock = scalar(t)
Hill = reliefLab(0.36,0.9,Clock)
Heading = vector(1,0,0)
Cloud = cloudLab(Hill,Heading,0.8)
Volume = det(Cloud)`,
  liveCaps: `Clock = scalar(t)
Left = leftLab(0.8,Clock,0.75)
Right = rightLab(0.8,Clock,0.25)
Heading = vector(0,1,0)
Cloud = cloudLab(Left,Heading,0.08)
Mirror = cloudLab(Right,Heading,0.08)
Volume = det(Cloud)`,
}
