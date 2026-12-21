import { atlasPlan, atlasSource, isGeodesicAtlas } from './geodesic-atlas.ts'
import { gluingPlan, gluingSource, isGluing, glueFields, resolvedField } from './gluing.ts'
import { matches } from '../core.ts'

type Surface = 'sphere' | 'torus'
export type GeometryPort = {
  kind: 'disks' | 'field' | 'point' | 'array' | 'evidence'
  space: string
  surface: Surface
  dimension: number
  domain: string
  basis: string
  units: string
  slots: string[]
  point?: number[]
  axes?: { label: string; size: number }[]
}
export function requirePort(name: string, expected: GeometryPort, actual: GeometryPort) {
  if (expected.kind !== actual.kind)
    throw Error(
      name +
        ' expects ' +
        expected.kind +
        ', received ' +
        actual.kind +
        '. ' +
        (expected.kind === 'field'
          ? 'Define a field on the chart.'
          : expected.kind === 'point'
            ? 'Sample the field at a base point.'
            : 'Select matching disk geometry.'),
    )
  for (const k of [
    'surface',
    'space',
    'dimension',
    'domain',
    'basis',
    'units',
    'slots',
    'point',
    'axes',
  ] as const) {
    if (!matches(expected[k] ?? null, actual[k] ?? null))
      throw Error(
        name +
          ' has incompatible ' +
          k +
          ' (' +
          JSON.stringify(actual[k]) +
          ' vs ' +
          JSON.stringify(expected[k]) +
          '). Choose the same surface, space and frame or use an explicit conversion.',
      )
  }
}
function port(
  surface: Surface,
  kind: GeometryPort['kind'],
  basis: string,
  domain: string,
): GeometryPort {
  return {
    kind,
    surface,
    space: surface === 'sphere' ? 'UnitSphere' : 'FlatSquareTorus',
    dimension: 2,
    basis,
    domain,
    slots: kind === 'point' || kind === 'field' ? ['up', 'down'] : [],
    units: kind === 'disks' ? 'rad' : '1',
  }
}
export function geometryIR(source: string) {
  const atlas = isGeodesicAtlas(source)
  if (!atlas && !isGluing(source)) throw Error('Expected geodesicAtlas or glueFields.')
  const p = atlas ? atlasPlan(source) : gluingPlan(source)
  const { surface, centers, radius } = p
  const disks = port(
    surface,
    'disks',
    surface === 'sphere' ? 'longitude-latitude' : 'periodic-xy',
    'real64',
  )
  const ports: Record<string, GeometryPort> = { disks }
  if ('probe' in p)
    ports.tensor = { ...port(surface, 'point', 'normal-A', 'real64'), point: p.probe }
  else {
    ports.restrictions = port(surface, 'field', 'east-north', 'integer-polynomial')
    ports.grid = {
      ...port(surface, 'array', 'cell centers', 'real64'),
      axes: [
        { label: 'y', size: surface === 'sphere' ? Math.ceil(p.grid / 2) : p.grid },
        { label: 'x', size: p.grid },
      ],
    }
    ports.evidence = port(
      surface,
      'evidence',
      'coefficient differences',
      'integer with numerical geometry',
    )
  }
  return {
    format: 'tensorscript/geometry-ports/1',
    source,
    ports,
    geometry: { surface, centers, radius },
  }
}
export function readGeometryIR(value: unknown) {
  const raw = value as ReturnType<typeof geometryIR>
  if (typeof raw?.source !== 'string') throw Error('Missing geometry source.')
  const fresh = geometryIR(raw.source)
  if (!matches(fresh, value)) throw Error('Geometry metadata disagrees with its source.')
  return fresh
}
// Replace only the three open disks. The receiving program owns everything else.
export function linkDisks(provider: string, receiver: string) {
  const a = geometryIR(provider),
    b = geometryIR(receiver)
  requirePort('geometry.disks', b.ports.disks, a.ports.disks)
  return isGeodesicAtlas(receiver)
    ? atlasSource({ ...atlasPlan(receiver), ...a.geometry })
    : gluingSource({ ...gluingPlan(receiver), ...a.geometry })
}
export function sampleSection(source: string, point: number[]) {
  const run = glueFields(source)
  const value = resolvedField(run, point)
  if (!value) throw Error('Choose a resolved field and a point in its domain.')
  return {
    type: { ...port(run.plan.surface, 'point', 'east-north', 'real64'), point: [...point] },
    value,
  }
}
