import {
  scalarDomain,
  compile,
  axesOf,
  slotsOf,
  sizesOf,
  dimensions,
  literal,
  type Program,
} from './core.ts'
import { compileFields, isFieldSource } from './fields/calculus.ts'
import { live } from './live.ts'

import { parseAbstract, isAbstract } from './language/abstract.ts'
import { metricGeometry, isMetricChart } from './fields/metric-chart.ts'
import { isSpacetime, spacetimePlan } from './fields/spacetime.ts'
import { isTopology, topologyPlan } from './fields/eversion.ts'
import { isLocal, localPlan } from './fields/local.ts'
import { isInspection, inspectionPlan } from './fields/inspector.ts'
import { isCovariantTaylor, covariantPlan } from './fields/covariant-taylor.ts'
import { isNeighborhood, neighborhoodPlan } from './fields/neighborhood.ts'
import { isGeodesicAtlas, atlasPlan } from './fields/geodesic-atlas.ts'
import { isGluing, gluingPlan } from './fields/gluing.ts'
type Mode =
  | 'glueFields'
  | 'geodesicAtlas'
  | 'neighborhood'
  | 'covariantTaylor'
  | 'inspection'
  | 'local'
  | 'topology'
  | 'spacetime'
  | 'metric'
  | 'abstract'
  | 'tensor'
  | 'field'
  | 'live'
const format = 'tensorscript/math-ir/1' as const
const ref = (value: string) => ({ kind: 'reference' as const, value })

// Lower a trusted compiler result. Serialized graphs enter through readIR.
export function tensorIR(p: Program) {
  return {
    mode: 'tensor' as const,
    domain: scalarDomain(p) === 'Rat' ? 'rational' : 'integer',
    spaces: 'spaces' in p ? p.spaces : [{ name: 'Z3', dimension: 3, line: 0 }],
    nodes: p.nodes.map(({ ...n }) => ({
      ...n,
      axes: axesOf(slotsOf(n)),
      shape: sizesOf(p, n),
      matrixShape: dimensions(p, n),
      inputs: n.args.map((value) =>
        literal(n.op) ? { kind: 'literal' as const, value } : ref(value),
      ),
    })),
    checks: p.checks,
  }
}

export function mathIR(
  source: string,
  mode: Mode = isGluing(source)
    ? 'glueFields'
    : isGeodesicAtlas(source)
      ? 'geodesicAtlas'
      : isNeighborhood(source)
        ? 'neighborhood'
        : isCovariantTaylor(source)
          ? 'covariantTaylor'
          : isInspection(source)
            ? 'inspection'
            : isLocal(source)
              ? 'local'
              : isTopology(source)
                ? 'topology'
                : isSpacetime(source)
                  ? 'spacetime'
                  : isMetricChart(source)
                    ? 'metric'
                    : isAbstract(source)
                      ? 'abstract'
                      : isFieldSource(source)
                        ? 'field'
                        : 'tensor',
  clock = 0,
) {
  const base = { format, source }
  if (mode === 'glueFields') {
    const { mode: resolution, ...plan } = gluingPlan(source)
    return { ...base, mode, domain: 'overlap fields', ...plan, resolution }
  }
  if (mode === 'geodesicAtlas')
    return { ...base, mode, domain: 'normal chart transitions', ...atlasPlan(source) }
  if (mode === 'neighborhood')
    return { ...base, mode, domain: 'geodesic polar', ...neighborhoodPlan(source) }
  if (mode === 'covariantTaylor')
    return { ...base, mode, domain: 'Levi-Civita path', ...covariantPlan(source) }
  if (mode === 'inspection')
    return { ...base, mode, domain: 'Taylor slice', ...inspectionPlan(source) }
  if (mode === 'local') return { ...base, mode, domain: 'local differential', ...localPlan(source) }
  if (mode === 'topology')
    return { ...base, mode, domain: 'immersed sphere', ...topologyPlan(source) }
  if (mode === 'spacetime')
    return { ...base, mode, domain: 'static spherical', ...spacetimePlan(source) }
  if (mode === 'metric')
    return { ...base, mode, domain: 'rational functions', ...metricGeometry(source) }
  if (mode === 'abstract')
    return { ...base, mode, domain: 'characteristic zero', ...parseAbstract(source) }
  if (mode === 'tensor') return { ...base, ...tensorIR(compile(source)) }
  if (mode === 'field') {
    const { chart, vars, nodes, checks } = compileFields(source)
    return {
      ...base,
      mode,
      domain: 'coordinate polynomials',
      chart,
      vars,
      checks,
      nodes: nodes.map((n) => ({ ...n, inputs: n.input ? [ref(n.input)] : [] })),
    }
  }
  if (mode !== 'live' || !Number.isFinite(clock)) throw Error('Invalid mode or clock.')
  const frame = live(source, clock)
  const names = new Set(frame.nodes.map((n) => n.name))
  return {
    ...base,
    mode,
    domain: 'floating point',
    ...frame,
    nodes: frame.nodes.map((n) => ({
      ...n,
      shape: n.kind === 'scalar' ? [] : n.kind === 'vector' ? [3] : [3, 3],
      inputs: n.args.map((value, i) => ({
        value,
        kind:
          i === 1 && n.op.startsWith('delay')
            ? 'previous'
            : names.has(value)
              ? 'reference'
              : value === 't'
                ? 'clock'
                : 'expression',
      })),
    })),
  }
}

export function readIR(raw: unknown) {
  const r = raw as ReturnType<typeof mathIR>
  if (
    !r ||
    r.format !== format ||
    typeof r.source !== 'string' ||
    ![
      'tensor',
      'field',
      'live',
      'abstract',
      'metric',
      'spacetime',
      'topology',
      'local',
      'glueFields',
      'geodesicAtlas',
      'neighborhood',
      'covariantTaylor',
      'inspection',
    ].includes(r.mode)
  )
    throw Error('Expected TensorScript math IR v1.')
  const fresh = mathIR(r.source, r.mode, r.mode === 'live' ? r.t : 0)
  if (!matches(JSON.parse(JSON.stringify(fresh)), raw)) throw Error('IR disagrees with its source.')
  return fresh
}
import { matches } from './core.ts'
