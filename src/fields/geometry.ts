import { sharedStep, metricStep, type Evolution } from './dynamics.ts'
import { seamAt, sheetAt } from './routed.ts'
import { wireSeries, vertex, type Site, type Arrival } from './diagram.ts'
import { surfaceSample } from './sculpt.ts'
import { type Stamp, boundary, painted, seam, compose2, square, type Edge } from './atlas.ts'
import { along, loopReading, gaussian, type UV } from './paths.ts'
import { parallelPath, loopTransport } from './holonomy.ts'
import { fieldSample, divergence } from './differential.ts'
import { gram, determinant } from './measure.ts'
import { transition, pullback, reframe, pairing } from './charts.ts'
import { modelAt, manifold, type MetricField } from './manifold.ts'
import {
  type Frame,
  type Tensor,
  tensor,
  compatible,
  inverseMetric,
  changeIndex,
  contract,
  lineProjection,
} from './slots.ts'

export type Result = Tensor & {
  events?: ReturnType<typeof sharedStep>['events']
  evolution?: Evolution
  stamps?: Stamp[]
  site?: Site
  arrivals?: Arrival[]
  field?: MetricField
  name: string
  op: string
  inputs: string[]
  line: number
}
const list = (s: string) => s.split(',').map((x) => x.trim())
function numbers(s: string) {
  return list(s).map((x) => {
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(x) || !Number.isFinite(+x))
      throw Error('Expected a finite number.')
    return Number(x)
  })
}
export function geometry(source: string, probe?: { metric: string; point: number[] }) {
  if (source.length > 32000) throw Error('Limit geometry source to 32,000 characters.')
  const frames = new Map<string, Frame>(),
    nodes = new Map<string, Result>()
  const scalars = new Map<string, ReturnType<typeof fieldSample>>()
  const derivatives = new Map<string, Tensor>()
  const tileMetric = (op?: string) =>
    op === 'sharedStep' || op === 'metricStep' || op === 'painted' || op === 'sculpt'
  const paths = new Map<string, ReturnType<typeof along>>()
  let pathBudget = 4096
  const identifications = new Map<string, string>()
  function identify(a: string, b: string, sign: number) {
    if (a === b) throw Error('Join two distinct edges.')
    for (const [x, y] of [
      [a, b],
      [b, a],
    ]) {
      const key = y + ':' + sign
      if (identifications.has(x) && identifications.get(x) !== key)
        throw Error('Inconsistent edge identification for ' + x)
      identifications.set(x, key)
    }
  }
  function spend(n: number) {
    if ((pathBudget -= n) < 0) throw Error('Use up to 4096 path steps per program.')
  }
  const charts = new Map<string, ReturnType<typeof transition>>()
  const origins = new Map<string, ReturnType<typeof manifold>>()
  function frame(name: string) {
    const f = frames.get(name)
    if (!f) throw Error('Declare frame ' + name + ' first.')
    return f
  }
  for (const [index, text] of source.split('\n').entries()) {
    const row = text.split('#')[0].trim()
    if (!row) continue
    try {
      if (nodes.size + frames.size >= 64) throw Error('Use at most 64 declarations.')
      const declaration = row.match(/^frame\s+([A-Za-z]\w*)\(([^()]+)\)\s*([+-])$/)
      const call = row.match(/^([A-Za-z]\w*)\s*=\s*([A-Za-z]\w*)\((.*)\)$/)
      const name = declaration?.[1] ?? call?.[1] ?? ''
      if (!name) throw Error('Expected frame V(x,y) + or name = operation(...).')
      if (frames.has(name) || nodes.has(name)) throw Error('Duplicate name ' + name)
      if (declaration) {
        const coordinates = list(declaration[2])
        if (
          coordinates.length < 2 ||
          coordinates.length > 4 ||
          new Set(coordinates).size !== coordinates.length ||
          coordinates.some(
            (x) => ['pi', 'sin', 'cos', 'exp'].includes(x) || !/^[A-Za-z]\w*$/.test(x),
          )
        )
          throw Error('Choose 2–4 distinct coordinate names.')
        frames.set(name, { name, coordinates, orientation: declaration[3] === '+' ? 1 : -1 })
        continue
      }
      const [, , op, body] = call!
      const args = list(body),
        inputs: string[] = []
      let site: Site | undefined, arrivals: Arrival[] | undefined
      let events: Result['events']
      let evolution: Evolution | undefined, stamps: Stamp[] | undefined
      let field: MetricField | undefined
      function input(i: number) {
        const x = nodes.get(args[i])
        if (!x) throw Error('Unknown tensor ' + args[i])
        if ((x.op === 'connection' && op !== 'riemann') || x.op === 'transformConnection')
          throw Error('Connection coefficients are not tensor components. Use riemann first.')
        inputs.push(x.name)
        return x
      }
      function evaluate(): Tensor {
        if (op === 'wireAt') {
          const parts = body.split(';').map((x) => x.trim())
          const [name, xy = '', grid = ''] = parts
          const t = nodes.get(name),
            g = t?.site && nodes.get(t.site.metric)
          if (parts.length !== 3 || !t?.site || !g?.field || list(grid).length !== 2)
            throw Error('Use wireAt(T; u,v; index,steps) with a located tensor.')
          const point = numbers(xy) as UV
          if (tileMetric(g.op)) square(point)
          const [index, steps] = numbers(grid)
          spend(steps)
          const sample = wireSeries(g.field, { ...t, site: t.site }, point, steps)(index)
          site = sample.site
          inputs.push(name)
          return sample.value
        }
        if (op === 'crossEdge') {
          const parts = body.split(';').map((x) => x.trim())
          const [key, target, route = '', resolution = '24'] = parts
          const t = nodes.get(key),
            from = t?.site && nodes.get(t.site.metric),
            to = nodes.get(target)
          if (!t?.site || !from?.field || !to?.field || !tileMetric(from.op) || !tileMetric(to.op))
            throw Error('Use a located tensor and painted or sculpted tiles.')
          const [a, b, sg, y] = list(route)
          if (
            parts.length < 3 ||
            parts.length > 4 ||
            list(route).length !== 4 ||
            !['1', '-1'].includes(sg) ||
            !/^\d+$/.test(resolution)
          )
            throw Error('Use crossEdge(T; target; E,W,1,0; steps).')
          const parameter = numbers(y)[0]
          const exit = boundary(a as Edge, parameter),
            entry = boundary(b as Edge, +sg * parameter)
          identify(from.name + '.' + a, target + '.' + b, +sg)
          const J = seam(from.field.frame, to.field.frame, exit, entry, a as Edge, b as Edge, +sg)
          const run = vertex(
            from.field,
            { metric: from.name, point: exit },
            'pass',
            [{ ...t, site: t.site }],
            +resolution,
            spend,
          )
          site = { metric: target, point: entry }
          inputs.push(key, target)
          arrivals = run.arrivals
          return seamAt(run.value, site, J.data)
        }
        if (op === 'sheetAt' || op === 'seamAt') {
          const parts = body.split(';').map((x) => x.trim())
          const [id, xy, spec, extra, entries] = parts
          const metric = nodes.get(id)
          if (!metric?.field || parts.length !== (op === 'sheetAt' ? 5 : 4))
            throw Error('Expected metric and point followed by sheet or seam parameters.')
          inputs.push(id)
          site = { metric: id, point: numbers(xy) as UV }
          if (tileMetric(metric.op)) square(site.point)
          vertex(metric.field, site, 'scalar', [0], 4, () => {})
          if (op === 'sheetAt') return sheetAt(site, spec, extra, entries)
          const source = nodes.get(spec)
          if (!source?.site) throw Error('Expected a located input at the seam exit.')
          inputs.push(spec)
          return seamAt(source, site, numbers(extra))
        }
        if (op === 'advanceAt') {
          const parts = body.split(';').map((x) => x.trim())
          const t = nodes.get(parts[0]),
            g = t?.site && nodes.get(t.site.metric)
          if (
            parts.length !== 2 ||
            !t?.site ||
            !g?.field ||
            !g.stamps ||
            !t.slots.length ||
            t.slots.at(-1)!.frame.coordinates.length < 2
          )
            throw Error('Supply a located tensor on a painted square and stride,steps.')
          const params = numbers(parts[1]),
            [stride, steps] = params
          const norm = Math.hypot(...t.data)
          if (params.length !== 2 || !(stride >= 0 && stride <= 0.5) || !Number.isFinite(norm))
            throw Error('Use stride 0–0.5 and a finite norm.')
          const point = t.site.point.map(
            (x, i) => x + stride * (1 - x * x) * (norm ? t.data[i] / norm : 0),
          ) as UV
          square(point)
          site = { metric: g.name, point }
          inputs.push(t.name, g.name)
          const result = vertex(g.field, site, 'pass', [{ ...t, site: t.site }], steps, spend)
          arrivals = result.arrivals
          return result.value
        }
        if (op === 'vertex3') {
          const parts = body.split(';').map((x) => x.trim()),
            [id, xy, operation, ports, resolution = '24'] = parts
          const metric = nodes.get(id)
          if (!metric?.field || parts.length < 4 || parts.length > 5 || !/^\d+$/.test(resolution))
            throw Error('Use vertex3(metric; u,v; operation; ports; steps).')
          inputs.push(id)
          site = { metric: id, point: numbers(xy) as UV }
          if (tileMetric(metric.op)) square(site.point)
          const values = list(ports).map((k) => {
            const value = nodes.get(k)
            if (!value) return numbers(k)[0]
            if (!value.site) throw Error('Expected a vertex3 input or a scalar literal.')
            inputs.push(k)
            return { ...value, site: value.site }
          })
          const result = vertex(metric.field, site, operation, values, +resolution, spend)
          arrivals = result.arrivals
          return result.value
        }

        if (op === 'scalarfield' || op === 'vectorfield') {
          const parts = body.split(';').map((x) => x.trim())
          const metric = nodes.get(parts[0]),
            model = origins.get(parts[0])
          if (parts.length !== 2 || !metric?.field || !model)
            throw Error('Use a declared metric followed by a semicolon and field formulas.')
          inputs.push(metric.name)
          const sample = fieldSample(metric.field, model, list(parts[1]), op === 'scalarfield')
          if (op === 'scalarfield') scalars.set(name, sample)
          else derivatives.set(name, sample.derivative)
          return sample.value
        }
        if (
          args.length === 1 &&
          (op === 'grad' || op === 'd' || op === 'hessian' || op === 'laplaceBeltrami')
        ) {
          const sample = scalars.get(input(0).name)
          if (!sample?.grad) throw Error('Expected a scalarfield with derivatives.')
          if (op === 'grad') derivatives.set(name, sample.derivative)
          return sample[op]!
        }
        if (args.length === 1 && (op === 'div' || op === 'covariant')) {
          const derivative = derivatives.get(input(0).name)
          if (!derivative) throw Error('Expected a vectorfield or grad with derivatives.')
          return op === 'div' ? divergence(derivative) : derivative
        }
        if (op === 'sculpt') {
          const parts = body.split(';').map((x) => x.trim())
          if (parts.length !== 3) throw Error('Use sculpt(A; u,v; 25 coefficients).')
          const f = frame(parts[0])
          if (f.coordinates.length !== 2) throw Error('A graph requires a 2D frame.')
          field = {
            frame: f,
            point: probe?.metric === name ? probe.point : numbers(parts[1]),
            formulas: [],
            heights: numbers(parts[2]),
          }
          const model = modelAt(field)
          origins.set(name, model)
          return model.g
        }
        if (
          (op === 'secondForm' ||
            op === 'meanCurvature' ||
            op === 'shapeOperator' ||
            op === 'height') &&
          args.length === 1
        ) {
          const g = input(0),
            f = g.field
          if (!f?.heights) throw Error('Use a sculpt metric.')
          const { z, H, a, b, c, w, E, F, G } = surfaceSample(f.heights, f.point)
          if (op === 'height') return tensor([], [z])
          if (op === 'meanCurvature') return tensor([], [H])
          if (op === 'secondForm')
            return tensor(
              g.slots,
              [a, b, b, c].map((x) => x / w),
            )
          return tensor(
            [{ frame: f.frame, dual: false }, g.slots[1]],
            [G * a - F * b, G * b - F * c, E * b - F * a, E * c - F * b].map(
              (x) => x / (w * w * w),
            ),
          )
        }
        if (op === 'resumeAt' && args.length === 2) {
          const t = input(0),
            g = input(1)
          if (
            !t.site ||
            (g.evolution?.source !== t.name && !g.events?.some((e) => e.source === t.name))
          )
            throw Error('Resume the same tensor that updated this metric.')
          site = { metric: g.name, point: t.site.point }
          return seamAt(t, site, [1, 0, 0, 1])
        }
        if (op === 'sharedStep') {
          const parts = body.split(';').map((x) => x.trim())
          const hits = list(parts[0]).map((key) => {
            const t = nodes.get(key)
            if (!t?.site) throw Error('Expected a located arrival.')
            return { ...t, site: t.site }
          })
          const g = nodes.get(hits[0].site.metric)
          if (!g?.field || !g.stamps || parts.length !== (g.events ? 3 : 4) || g.evolution)
            throw Error(
              'Start sharedStep on a painted tile with angle,x,y. Subsequent steps inherit the driver.',
            )
          const seed = g.events ? undefined : numbers(parts[3])
          if (seed && seed.length !== 3) throw Error('Give angle,x,y.')
          const state = g.events?.[0].next ?? { t: seed![0], x: seed![1], y: seed![2] }
          const update = sharedStep(hits, g.stamps, state, numbers(parts[1]), numbers(parts[2]))
          events = update.events
          stamps = update.stamps
          inputs.push(...events.map((e) => e.source), g.name)
          field = painted(
            g.field.frame,
            probe?.metric === name ? probe.point : g.field.point,
            stamps,
          )
          const model = modelAt(field)
          origins.set(name, model)
          return model.g
        }
        if (op === 'metricStep') {
          const parts = body.split(';').map((x) => x.trim())
          const [key, controls, initial] = parts
          const t = nodes.get(key),
            g = t?.site && nodes.get(t.site.metric)
          if (
            !t?.site ||
            !g?.field ||
            !g.stamps ||
            g.events ||
            parts.length !== (g.evolution ? 2 : 3)
          )
            throw Error(
              'Start metricStep on a painted tile with angle,x,y. Subsequent steps inherit the memory.',
            )
          const seed = g.evolution ? undefined : numbers(initial)
          if (seed && seed.length !== 3) throw Error('Give angle,x,y.')
          const state = g.evolution?.next ?? { t: seed![0], x: seed![1], y: seed![2] }
          const update = metricStep({ ...t, site: t.site }, g.stamps, state, numbers(controls))
          evolution = update.evolution
          stamps = update.stamps
          inputs.push(key, g.name)
          const point = probe?.metric === name ? probe.point : t.site.point
          field = painted(g.field.frame, point, stamps)
          const model = modelAt(field)
          origins.set(name, model)
          return model.g
        }
        if (op === 'painted') {
          const [id, p, ...brushes] = body.split(';').map((x) => x.trim())
          if (!p) throw Error('Supply a frame and starting point.')
          stamps = brushes.map(numbers) as Stamp[]
          field = painted(frame(id), probe?.metric === name ? probe.point : numbers(p), stamps)
          const model = manifold(field.frame, field.formulas, field.point)
          origins.set(name, model)
          return model.g
        }
        if (op === 'stitch') {
          const parts = body.split(';').map((x) => x.trim())
          const [id, target] = list(parts[0]),
            run = paths.get(id),
            to = nodes.get(target)
          if (
            parts.length !== 2 ||
            list(parts[0]).length !== 2 ||
            !run ||
            !tileMetric(nodes.get(nodes.get(id)!.inputs[0])?.op) ||
            !to ||
            !tileMetric(to.op) ||
            !to.field
          )
            throw Error('Join an along path on a painted or sculpted square to a compatible tile.')
          const [exit, entry, sign] = list(parts[1])
          if (list(parts[1]).length !== 3 || !['1', '-1'].includes(sign))
            throw Error('Specify exit, entry and sign.')
          inputs.push(id, target)
          return seam(
            run.transport.slots[0].frame,
            to.field.frame,
            run.points.at(-1)!,
            to.field.point,
            exit as Edge,
            entry as Edge,
            +sign,
          )
        }
        if (op === 'compose2' && args.length === 2) return compose2(input(0), input(1))
        if (op === 'along') {
          const [id, step, ...coords] = body.split(';').map((x) => x.trim())
          const metric = nodes.get(id)
          if (!metric?.field || !/^\d+$/.test(step)) throw Error('Use along(g; steps; u0,v0; ...).')
          if ((pathBudget -= (+step * (coords.length - 1)) / 3) < 0)
            throw Error('Use up to 4096 path steps per program.')
          const points = coords.map(numbers) as UV[]
          if (tileMetric(metric.op)) points.forEach(square)
          const run = along(metric.field, points, +step)
          inputs.push(id)
          paths.set(name, run)
          return run.transport
        }
        if ((op === 'loopAngle' || op === 'tangentArea' || op === 'loopK') && args.length === 1) {
          const path = paths.get(input(0).name)
          if (!path) throw Error('Use the output of along.')
          const r = loopReading(path)
          return tensor(
            [],
            [op === 'loopAngle' ? r.angle : op === 'loopK' ? r.estimate : r.tangentArea],
          )
        }
        if (op === 'gaussian' && args.length === 1) {
          const g = input(0).field
          if (!g) throw Error('Use a declared metric.')
          return tensor([], [gaussian(g)])
        }
        if (op === 'transport' || op === 'holonomy') {
          const parts = body.split(';').map((x) => x.trim()),
            metric = nodes.get(parts[0])
          if (!metric?.field || parts.length !== 2)
            throw Error('Expected a metric and path parameters separated by a semicolon.')
          const params = numbers(parts[1])
          if (params.length !== (op === 'transport' ? 2 : 4))
            throw Error('Use transport(g; distance,steps) or holonomy(g; period,sign,steps,laps).')
          if ((pathBudget -= params[op === 'transport' ? 1 : 2]) < 0)
            throw Error('Use up to 4096 path steps per program.')
          inputs.push(metric.name)
          return op === 'transport'
            ? parallelPath(metric.field, params[0], params[1]).transport
            : loopTransport(metric.field, params[0], params[1], params[2], params[3]).holonomy
        }
        if ((op === 'reframe' || op === 'unframe') && args.length === 2)
          return reframe(input(0), input(1), op === 'unframe')
        if (op === 'pair' && args.length === 2) return pairing(input(0), input(1))
        if (op === 'jacobian') {
          const terms = body.split(';').map((x) => x.trim())
          if (terms.length !== 2 || list(terms[0]).length !== 2)
            throw Error('Use jacobian(g,Target; expressions).')
          const [src, dst] = list(terms[0])
          const field = nodes.get(src)?.field
          if (!field) throw Error('Choose a source metric.')
          inputs.push(src)
          const chart = transition(field, frame(dst), list(terms[1]))
          charts.set(name, chart)
          return chart.jacobian
        }
        if (
          ['pullback', 'transformConnection', 'transformRiemann'].includes(op) &&
          args.length === 2
        ) {
          const target = input(0).field,
            chart = charts.get(input(1).name)
          if (!target || !chart) throw Error('Choose a target metric and chart Jacobian.')
          const pulled = pullback(target, chart)
          if (op === 'pullback') return pulled.metric
          if (op === 'transformRiemann') return pulled.riemann
          const s = chart.jacobian.slots[1]
          return tensor([{ ...s, dual: false }, s, s], pulled.gamma)
        }
        if (op === 'tensor') {
          const fields = body.split(';').map((s) => s.trim())
          if (fields.length !== 3) throw Error('Use tensor(V V*; unit; entries).')
          const slots = fields[0]
            .split(/\s+/)
            .map((x) => ({ frame: frame(x.replace(/\*$/, '')), dual: x.endsWith('*') }))
          return tensor(slots, numbers(fields[2]), fields[1])
        }
        if (op === 'metric') {
          const fields = body.split(';').map((s) => s.trim())
          if (fields.length !== 2 && fields.length !== 3)
            throw Error('Use metric(V; entries) or metric(V; point; entries).')
          const f = frame(fields[0])
          const point = fields.length === 3 ? numbers(fields[1]) : f.coordinates.map(() => 0)
          if (point.length !== f.coordinates.length) throw Error('Wrong point dimension.')
          field = {
            frame: f,
            point: probe?.metric === name ? probe.point : point,
            formulas: list(fields.at(-1)!),
          }
          const model = manifold(f, field.formulas, field.point)
          origins.set(name, model)
          return model.g
        }
        if (['connection', 'riemann', 'weyl'].includes(op) && args.length === 1) {
          const x = input(0)
          const expected =
            op === 'connection' ? 'metric' : op === 'riemann' ? 'connection' : 'riemann'
          const model = origins.get(x.name)
          if (!model || (x.op !== expected && !(expected === 'metric' && tileMetric(x.op))))
            throw Error('Expected the output of ' + expected + '.')
          origins.set(name, model)
          if (op === 'connection') return model.connection
          const curvature = model.curvature()
          return op === 'riemann' ? curvature.R : curvature.weyl()
        }
        if (op === 'einstein' && args.length === 3) {
          const r = input(0),
            g = input(1),
            s = input(2)
          compatible(r, g)
          if ((g.op !== 'metric' && !tileMetric(g.op)) || s.slots.length || s.unit !== '1')
            throw Error('Give Ricci, metric and dimensionless scalar.')
          return tensor(
            g.slots,
            r.data.map((x, i) => x - 0.5 * s.data[0] * g.data[i]),
          )
        }
        if (op === 'det' && args.length === 1) {
          const a = input(0)
          if (
            a.unit !== '1' ||
            a.slots.length !== 2 ||
            a.slots[0].frame.coordinates.length !== a.slots[1].frame.coordinates.length
          )
            throw Error('Use a dimensionless square component matrix.')
          return tensor([], [determinant(a.data, a.slots[0].frame.coordinates.length)])
        }
        if (['inner', 'norm2', 'gramdet', 'gram'].includes(op)) {
          const label = op === 'gram' ? frame(args[0]) : undefined
          const start = label ? 1 : 0
          const metric = input(start)
          const vectors = args.slice(start + 1).map((_, i) => input(start + 1 + i))
          if ((op === 'inner' && vectors.length !== 2) || (op === 'norm2' && vectors.length !== 1))
            throw Error('Use inner(g,u,v) or norm2(g,u).')
          const m = gram(metric, vectors)
          if (label) {
            if (label.coordinates.length !== vectors.length)
              throw Error('One Gram frame axis per vector.')
            const slot = { frame: label, dual: true }
            return tensor([slot, slot], m.entries)
          }
          return tensor([], [op === 'inner' ? m.entries[1] : m.det])
        }
        if (op === 'inverse' && args.length === 1) return inverseMetric(input(0))
        if ((op === 'raise' || op === 'lower') && args.length === 3)
          return changeIndex(input(0), input(1), +args[2], op === 'raise')
        if (op === 'contract' && args.length === 3) return contract(input(0), +args[1], +args[2])
        if (op === 'project' && args.length === 3)
          return lineProjection(input(0), input(1), input(2))
        if ((op === 'add' || op === 'sub') && args.length === 2) {
          const a = input(0),
            b = input(1)
          compatible(a, b)
          return tensor(
            a.slots,
            a.data.map((x, i) => (op === 'add' ? x + b.data[i] : x - b.data[i])),
            a.unit,
          )
        }
        throw Error('Unknown operation or wrong input count for ' + op + '.')
      }
      const result = evaluate()
      nodes.set(name, {
        ...result,
        ...(stamps ? { stamps, evolution, events } : {}),
        ...(site ? { site, arrivals } : {}),
        field,
        name,
        op,
        inputs,
        line: index + 1,
      })
    } catch (error) {
      throw Error('Line ' + (index + 1) + ' · ' + (error as Error).message)
    }
  }
  if (!nodes.size) throw Error('Define a tensor or metric.')
  return { frames: [...frames.values()], nodes: [...nodes.values()] }
}
