import { compileComponent, series } from './taylor.ts'
export const isInspection = (source: string) => /^\s*inspect\s+[A-Za-z]\w*\s*\(/m.test(source)
function bounded(text: string, min: number, max: number, integer = false) {
  const x = Number(text)
  if (!text.trim() || !(x >= min && x <= max) || (integer && !Number.isInteger(x)))
    throw Error('Expected ' + (integer ? 'an integer' : 'a number') + ' from ' + min + ' to ' + max)
  return x
}
const split = (s: string) => s.split(',').map((x) => x.trim())
export function inspectionPlan(source: string) {
  if (source.length > 65536) throw Error('Inspector source exceeds 64 KiB characters.')
  const lines = source
    .trim()
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean)
  const header = /^inspect\s+([A-Za-z]\w*)\(([^()]+)\)$/.exec(lines[0])
  if (!header) throw Error('Start with inspect Name(x,y).')
  const vars = split(header[2])
  if (
    vars.length < 2 ||
    vars.length > 8 ||
    new Set(vars).size !== vars.length ||
    vars.some((x) => !/^[A-Za-z]\w*$/.test(x) || ['sin', 'cos', 'exp', 'pi'].includes(x))
  )
    throw Error('Use 2–8 distinct coordinate names.')
  function line(i: number, key: string) {
    const [left, right, ...extra] = (lines[i] ?? '').split('=')
    if (left.trim() !== key || !right || extra.length)
      throw Error('Expected ' + key + ' on line ' + (i + 1))
    return right.trim()
  }
  const shapeText = line(1, 'shape')
  const shape = shapeText === 'scalar' ? [] : split(shapeText).map((x) => bounded(x, 1, 64, true))
  const components = line(2, 'field')
    .split(';')
    .map((x) => x.trim())
  if (
    shape.length > 8 ||
    components.length > 64 ||
    shape.reduce((a, b) => a * b, 1) !== components.length
  )
    throw Error('Match shape to row-major components. Use up to 8 slots and 64 components.')
  const component = bounded(line(3, 'component'), 1, components.length, true)
  const axes = split(line(4, 'axes')).map((x) => vars.indexOf(x))
  if (axes.length !== 2 || axes.includes(-1) || axes[0] === axes[1])
    throw Error('Choose two different coordinate axes.')
  const order = bounded(line(5, 'order'), 0, 6, true),
    radius = bounded(line(6, 'radius'), 0.0001, 10)
  if (lines.length < 8 || lines.length > 11) throw Error('Use one to four probes.')
  const probes = lines.slice(7).map((row) => {
    const m = /^([A-Za-z]\w*)\s*=\s*probe\(([^()]*)\)$/.exec(row)
    if (!m) throw Error('Use A = probe(0,0) with one coordinate per variable.')
    const point = split(m[2]).map((x) => bounded(x, -1000, 1000))
    if (point.length !== vars.length) throw Error('Probe dimension mismatch.')
    return { name: m[1], point }
  })
  if (new Set(probes.map((p) => p.name)).size !== probes.length)
    throw Error('Use distinct probe names.')
  components.forEach((s) => compileComponent(s, vars))
  return { name: header[1], vars, shape, components, component, axes, order, radius, probes }
}
export function inspectionSource(p: ReturnType<typeof inspectionPlan>) {
  return [
    'inspect ' + p.name + '(' + p.vars.join(',') + ')',
    'shape = ' + (p.shape.join(',') || 'scalar'),
    'field = ' + p.components.join('; '),
    'component = ' + p.component,
    'axes = ' + p.axes.map((i) => p.vars[i]).join(','),
    'order = ' + p.order,
    'radius = ' + p.radius,
    ...p.probes.map((q) => q.name + ' = probe(' + q.point.join(',') + ')'),
  ].join('\n')
}
export function inspectField(source: string) {
  const plan = inspectionPlan(source),
    { vars, component, axes, order, radius } = plan
  const fields = plan.components.map((s) => compileComponent(s, vars)),
    f = fields[component - 1]
  const ring = series(order, axes),
    scalar = series(0, axes)
  const results = plan.probes.map(({ name, point }) => {
    try {
      const values = fields.map((g) => g(point, scalar)[0]),
        coefficients = f(point, ring)
      const terms: { i: number; j: number; coefficient: number }[] = []
      for (let degree = 0; degree <= order; degree++)
        for (let j = 0; j <= degree; j++) {
          const i = degree - j
          terms.push({ i, j, coefficient: coefficients[i * (order + 1) + j] })
        }
      const errors = Array(order + 1).fill(0) as number[]
      const grid = Array.from({ length: 17 }, (_, row) =>
        Array.from({ length: 17 }, (_, col) => {
          const x = ((col - 8) * radius) / 8,
            y = ((row - 8) * radius) / 8,
            p = point.slice()
          p[axes[0]] += x
          p[axes[1]] += y
          const actual = f(p, scalar)[0]
          let approx = 0
          for (const { i, j, coefficient } of terms) {
            approx += coefficient * x ** i * y ** j
            if (i !== 0) continue // Last monomial of this total degree.
            errors[i + j] = Math.max(errors[i + j], Math.abs(actual - approx))
          }
          if (!Number.isFinite(approx) || !Number.isFinite(actual - approx))
            throw Error('Taylor sample overflow.')
          return { actual, approx, residual: actual - approx }
        }),
      )
      if (!errors.every(Number.isFinite)) throw Error('Error overflow.')
      return { name, point, values, terms, errors, grid }
    } catch (error) {
      throw Error(name + ' · ' + String(error))
    }
  })
  return { plan, results }
}
