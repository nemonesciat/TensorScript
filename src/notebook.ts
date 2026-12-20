import { live } from './live.ts'
import { liveExamples } from './fields/live.ts'
import { clockAt, ticks } from './fields/delay.ts'

export type Trial = { gains: number[]; seed: number[]; base: number; lag: boolean; tick: number }
export type Notebook = {
  format: 'tensorscript.metric-notebook/1'
  title: string
  trial: Trial
  notes: { trial: Trial; text: string }[]
}
export function newNotebook(): Notebook {
  return {
    format: 'tensorscript.metric-notebook/1',
    title: 'How does metric strength change the response?',
    trial: { gains: [0, 1, 2, 4], seed: [0.2, 0.7, 0.1], base: 16, lag: false, tick: 0 },
    notes: [],
  }
}
function trial(x: Trial): Trial {
  if (
    !Array.isArray(x?.gains) ||
    x.gains.length < 2 ||
    x.gains.length > 4 ||
    new Set(x.gains).size !== x.gains.length ||
    !x.gains.every((g) => Number.isFinite(g) && g >= 0 && g <= 4)
  )
    throw Error('Use 2–4 distinct gains in [0,4].')
  if (
    !Array.isArray(x.seed) ||
    x.seed.length !== 3 ||
    !x.seed.every((s) => Number.isFinite(s) && Math.abs(s) <= 10)
  )
    throw Error('Use three seed coefficients from −10 to 10.')
  if (
    ![0, 4, 8, 16, 32].includes(x.base) ||
    typeof x.lag !== 'boolean' ||
    !Number.isInteger(x.tick) ||
    x.tick < 0 ||
    x.tick > ticks
  )
    throw Error('Invalid feedback base, lag or tick.')
  return { gains: [...x.gains], seed: [...x.seed], base: x.base, lag: x.lag, tick: x.tick }
}
export function readNotebook(input: unknown): Notebook {
  const b = input as Notebook
  if (
    b?.format !== 'tensorscript.metric-notebook/1' ||
    typeof b.title !== 'string' ||
    b.title.length > 120 ||
    !Array.isArray(b.notes) ||
    b.notes.length > 32
  )
    throw Error('Expected a metric notebook v1 with up to 32 observations.')
  return {
    format: b.format,
    title: b.title,
    trial: trial(b.trial),
    notes: b.notes.map((n) => {
      if (typeof n?.text !== 'string' || !n.text.trim() || n.text.length > 500)
        throw Error('Use 1–500 characters per observation.')
      return { text: n.text, trial: trial(n.trial) }
    }),
  }
}

// Generate the same executable program that Workbench receives.
export function compareMetrics(input: Trial) {
  const config = trial(input)
  return config.gains.map((gain) => {
    const source = (config.lag ? liveExamples.liveLag : liveExamples.liveLoop)
      .replace('vector(0.2,0.7,0.1)', 'vector(' + config.seed.join(',') + ')')
      .replace('metricLab(State,2)', 'metricLab(State,' + gain + ')')
      .replace('feedbackLab(State,16,1)', 'feedbackLab(State,' + config.base + ',1)')
    const frames = Array.from({ length: ticks + 1 }, (_, tick) => {
      const nodes = live(source, clockAt(tick)).nodes
      const get = (key: string) => nodes.find((n) => n.name === key)!.data
      const metric = get('Metric'),
        applied = config.lag ? get('Lag') : metric,
        response = get('Response'),
        memory = get('Memory')
      const residual = Math.hypot(
        ...memory.map(
          (a, i) => a - response.reduce((sum, v, j) => sum + applied[3 * i + j] * v, 0),
        ),
      )
      const det = get('Size')[0]
      return {
        tick,
        state: get('State'),
        metric,
        response,
        det,
        density: Math.sqrt(det),
        norm: get('Speed')[0],
        residual,
      }
    })
    return { gain, source, frames }
  })
}
export type MetricRun = ReturnType<typeof compareMetrics>[number]
export function metricCsv(runs: MetricRun[]) {
  return (
    [
      'gain,tick,det,density,response_norm,residual,state1,state2,state3,response1,response2,response3',
      ...runs.flatMap((r) =>
        r.frames.map((f) =>
          [r.gain, f.tick, f.det, f.density, f.norm, f.residual, ...f.state, ...f.response].join(
            ',',
          ),
        ),
      ),
    ].join('\n') + '\n'
  )
}
