import { compileComponent, series } from './taylor.ts'
import { integratePath } from './holonomy.ts'
import { jet } from './jets.ts'
import { carry } from './routed.ts'
import { inverseMatrix, tensor, type Frame } from './slots.ts'

export const isCovariantTaylor = (s: string) => /^\s*covariantTaylor\s+/m.test(s)
export function covariantPlan(source: string) {
  if (source.length > 16384) throw Error('Limit the program to 16 KiB.')
  const lines = source
    .trim()
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
  const head = /^covariantTaylor\s+([A-Za-z]\w*)\(([A-Za-z]\w*),\s*([A-Za-z]\w*)\)$/.exec(lines[0])
  if (!head || ![8, 9].includes(lines.length))
    throw Error('Use covariantTaylor Name(x,y) with seven settings.')
  const vars = head.slice(2)
  if (vars[0] === vars[1] || vars.some((x) => ['sin', 'cos', 'exp', 'pi'].includes(x)))
    throw Error('Choose two distinct coordinate names.')
  function get(i: number, key: string) {
    const [k, v, ...extra] = lines[i].split('=')
    if (k.trim() !== key || !v?.trim() || extra.length)
      throw Error('Expected ' + key + ' on line ' + (i + 1))
    return v.trim()
  }
  function list(i: number, key: string, n: number, names = vars) {
    const items = get(i, key)
      .split(';')
      .map((s) => s.trim())
    if (items.length !== n || items.some((x) => x.length > 200))
      throw Error('Use ' + n + ' expressions of up to 200 characters for ' + key + '.')
    for (const s of items) compileComponent(s, names)
    return items
  }
  const metric = list(1, 'metric', 3),
    path = list(2, 'path', 2, ['t']),
    slots = get(3, 'slots')
  if (!/^(scalar|[ud]{1,4})$/.test(slots)) throw Error('Use scalar or up to four u/d slots.')
  const field = list(4, 'field', slots === 'scalar' ? 1 : 2 ** slots.length)
  const range = Number(get(5, 'range')),
    order = Number(get(6, 'order')),
    steps = Number(get(7, 'steps'))
  if (!(
    range > 0 &&
    range <= 20 &&
    Number.isInteger(order) &&
    order >= 0 &&
    order <= 6 &&
    Number.isInteger(steps) &&
    steps >= 8 &&
    steps <= 512
  ))
    throw Error('Use 0 < range ≤ 20, order 0–6 and 8–512 steps.')
  const detour = lines.length === 9 ? Number(get(8, 'detour')) : 0
  if (!(Math.abs(detour) <= 2)) throw Error('Use detour between −2 and 2.')
  return { name: head[1], vars, metric, path, slots, field, range, order, steps, detour }
}
type Plan = ReturnType<typeof covariantPlan>
export function covariantSource(p: Plan) {
  return [
    'covariantTaylor ' + p.name + '(' + p.vars.join(',') + ')',
    'metric = ' + p.metric.join('; '),
    'path = ' + p.path.join('; '),
    'slots = ' + p.slots,
    'field = ' + p.field.join('; '),
    'range = ' + p.range,
    'order = ' + p.order,
    'steps = ' + p.steps,
    ...(p.detour ? ['detour = ' + p.detour] : []),
  ].join('\n')
}

// The first series variable is curve time, the second a temporary coordinate
// displacement. Extracting its linear term gives ∂_i g along the entire jet.
function expansion(p: Plan, metric: string[], bend: number) {
  const n = p.order + 1,
    R = series(p.order, [0]),
    { add, mul, constant } = R
  const time = R.variable([0], 0)
  const coords = p.path.map((s) => compileComponent(s, ['t'])([0], R))
  const h = time.map((x) => x / p.range)
  coords[0] = add(coords[0], mul(h, add(constant(1), h, -1)), 4 * bend)
  const apply = (s: string, axis = -1) =>
    compileComponent(s, p.vars)([], {
      ...R,
      variable: (_, i) => {
        const v = coords[i].slice()
        if (i === axis && p.order) v[1]++
        return v
      },
    })
  const derivative = (a: number[], axis = 0) =>
    constant(0).map((_, k) => {
      const i = k / n
      if (k % n) return 0
      return axis ? (a[k + 1] ?? 0) : (i + 1) * (a[k + n] ?? 0)
    })
  const g = metric.map((s) => apply(s)),
    dg = [0, 1].map((i) => metric.map((s) => derivative(apply(s, i), 1)))
  const invDet = R.power(add(mul(g[0], g[3]), mul(g[1], g[2]), -1), -1)
  const inverse = [g[3], g[1].map((x) => -x), g[2].map((x) => -x), g[0]].map((x) => mul(invDet, x))
  const velocity = coords.map((c) => derivative(c))
  const connection = [0, 1, 2, 3].map((k) => {
    const i = k >> 1,
      j = k % 2
    let a = constant(0)
    for (let l = 0; l < 2; l++)
      for (let m = 0; m < 2; m++) {
        const lower = add(add(dg[l][2 * m + j], dg[j][2 * m + l]), dg[m][2 * l + j], -1)
        a = add(a, mul(velocity[l], mul(inverse[2 * i + m], lower)), 0.5)
      }
    return a
  })
  const raw = p.field.map((s) => apply(s))
  let current = raw
  const coefficients = [raw.map((x) => x[0])]
  for (let degree = 1; degree < n; degree++) {
    // Apply D_t to every slot, dividing as we go to store D_t^k / k!.
    current = current.map((a, k) => {
      let b = derivative(a)
      if (p.slots !== 'scalar')
        for (let slot = 0; slot < p.slots.length; slot++) {
          const stride = 2 ** (p.slots.length - slot - 1),
            i = Math.floor(k / stride) % 2,
            dual = p.slots[slot] === 'd'
          for (let j = 0; j < 2; j++) {
            const m = connection[dual ? 2 * j + i : 2 * i + j]
            b = add(b, mul(m, current[k + (j - i) * stride]), dual ? -1 : 1)
          }
        }
      return b.map((x) => x / degree)
    })
    coefficients.push(current.map((x) => x[0]))
  }
  const ordinary = coefficients.map((_, i) => raw.map((v) => v[i * n]))
  if (![...coefficients, ...ordinary].flat().every(Number.isFinite))
    throw Error('Non-finite Taylor coefficients.')
  return { coefficients, ordinary }
}

function trace(source: string, bend: number) {
  if (!Number.isFinite(bend) || Math.abs(bend) > 2) throw Error('Use a bend from −2 to 2.')
  const plan = covariantPlan(source),
    {
      metric: [E, F, G],
      path,
      range,
      steps,
      vars,
    } = plan
  const metric = [E, F, F, G],
    frame: Frame = { name: plan.name, coordinates: vars, orientation: 1 }
  const curve = (_: number, s: number) => {
    const j = path.map((f) => jet(f, ['t'], [s * range]))
    return {
      point: [j[0].v + 4 * bend * s * (1 - s), j[1].v],
      velocity: [j[0].d[0] * range + 4 * bend * (1 - 2 * s), j[1].d[0] * range],
    }
  }
  const base = curve(0, 0).point
  const run = integratePath({ frame, point: base, formulas: metric }, 1, steps, curve)
  const { coefficients, ordinary } = expansion(plan, metric, bend)
  const slots =
    plan.slots === 'scalar' ? [] : Array.from(plan.slots, (s) => ({ frame, dual: s === 'd' }))
  const x = Math.sqrt(run.base[0]),
    y = run.base[1] / x
  const coframe = [x, y, 0, Math.sqrt(run.base[3] - y * y)]
  function transform(data: number[], matrix: number[]) {
    return carry(tensor(slots, data), { metric: frame.name, point: [base[0], base[1]] }, matrix)
      .data
  }
  const norm = (a: number[], b: number[]) =>
    Math.hypot(
      ...transform(
        a.map((x, i) => x - b[i]),
        coframe,
      ),
    )
  const fields = plan.field.map((s) => compileComponent(s, vars)),
    scalar = series(0, [])
  const samples = run.path.map((P, i) => {
    const t = (range * i) / steps,
      point = curve(0, i / steps).point
    const back = inverseMatrix(P, 2)
    const value = fields.map((f) => f(point, scalar)[0]),
      returned = transform(value, back)
    const sum = (terms: number[][]) =>
      terms[0].map((_, k) => terms.reduceRight((s, row) => s * t + row[k], 0))
    const prediction = sum(coefficients),
      chart = sum(ordinary)
    const error = norm(returned, prediction),
      chartError = norm(returned, transform(chart, back)),
      change = norm(returned, coefficients[0])
    if (![error, chartError, change].every(Number.isFinite))
      throw Error('Transport comparison overflow.')
    return { t, point, P, value, returned, prediction, chart, error, chartError, change }
  })
  return { plan, bend, coefficients, ordinary, gram: run.base, drift: run.drift, samples, coframe }
}

export function covariantTaylor(source: string) {
  const direct = trace(source, 0),
    { detour } = direct.plan
  if (!detour) return { ...direct, alternate: null, gap: null }
  const alternate = trace(source, detour)
  const { vars, name, slots } = direct.plan,
    frame: Frame = { name, coordinates: vars, orientation: 1 }
  const endpoint = direct.samples.at(-1)!.returned,
    other = alternate.samples.at(-1)!.returned
  const delta = tensor(
    slots === 'scalar' ? [] : Array.from(slots, (s) => ({ frame, dual: s === 'd' })),
    endpoint.map((x, i) => x - other[i]),
  )
  const gap = Math.hypot(...carry(delta, { metric: name, point: [0, 0] }, direct.coframe).data)
  return { ...direct, alternate, gap }
}
