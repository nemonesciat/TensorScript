import {
  exact,
  rationalLiteral,
  plus,
  times,
  divide,
  oversized,
  type Exact,
} from './language/scalars.ts'

function scalar(x: unknown): Exact {
  if (typeof x !== 'string') throw Error('Use quoted rational values')
  return exact(rationalLiteral(x, 1))
}
function index(x: unknown, n: number) {
  if (typeof x !== 'number' || !Number.isInteger(x) || x < 0 || x >= n)
    throw Error('Patch index outside domain')
  return x
}
function checked(x: Exact) {
  if (oversized(x)) throw Error('Patch rational work limit exceeded')
  return x
}
const neg = (x: Exact) => times(-1n, x)
const add = (x: Exact, y: Exact) => checked(plus(x, y))
const mul = (x: Exact, y: Exact) => checked(times(x, y))

// Each overlap prescribes a difference of local correction coefficients.
// Attach all pinned vertices to a single extra vertex whose value is zero.
function glue(weights: unknown, edges: unknown, pins: unknown) {
  if (
    !Array.isArray(weights) ||
    !weights.length ||
    weights.length > 1024 ||
    !Array.isArray(edges) ||
    edges.length > 8192 ||
    !Array.isArray(pins) ||
    pins.length > weights.length
  )
    throw Error('Expected weights, edges and protected arrays within size limits')
  const w = weights.map(scalar)
  if (w.some((x) => x === 0n || String(x).startsWith('-'))) throw Error('Weights must be positive')
  const n = w.length
  const adj = Array.from({ length: n + 1 }, () => [] as { to: number; gap: Exact }[])
  function link(a: number, b: number, gap: Exact) {
    adj[a].push({ to: b, gap })
    adj[b].push({ to: a, gap: neg(gap) })
  }
  for (const e of edges) {
    if (!Array.isArray(e) || e.length !== 3) throw Error('Expected [from,to,difference]')
    link(index(e[0], n), index(e[1], n), scalar(e[2]))
  }
  for (const pin of pins) link(n, index(pin, n), 0n)
  const x: Exact[] = Array(n + 1).fill(0n)
  const parent = Array(n + 1).fill(-1) as number[]
  function path(i: number) {
    const p = [i]
    while (parent[i] !== i) {
      i = parent[i]
      p.push(i)
    }
    return p.reverse()
  }
  for (let root = n; root >= 0; root--) {
    if (parent[root] !== -1) continue
    const queue = [root]
    parent[root] = root
    for (const i of queue) {
      for (const { to, gap } of adj[i]) {
        const value = add(x[i], gap)
        if (parent[to] === -1) {
          parent[to] = i
          x[to] = value
          queue.push(to)
        } else if (add(value, neg(x[to])) !== 0n) {
          const start = path(i)
          const end = path(to).reverse()
          const walk = [...start, ...end]
          // Parallel edges can share endpoints. Record every signed increment.
          const increments = walk
            .slice(1)
            .map((v, j) => String(j === start.length - 1 ? gap : add(x[v], neg(x[walk[j]]))))
          return {
            status: 'obstructed',
            anchor: n,
            walk,
            increments,
            edgeGap: String(gap),
            residual: String(add(value, neg(x[to]))),
          }
        }
      }
    }
    // Free components admit one additive constant. Center in the price metric.
    if (root !== n) {
      const moment = queue.reduce<Exact>((s, i) => add(s, mul(w[i], x[i])), 0n)
      const mass = queue.reduce<Exact>((s, i) => add(s, w[i]), 0n)
      const shift = checked(divide(moment, mass, 1))
      for (const i of queue) x[i] = add(x[i], neg(shift))
    }
  }
  return {
    status: 'compatible',
    coefficients: x.slice(0, n).map(String),
    action: String(w.reduce<Exact>((s, p, i) => add(s, mul(p, mul(x[i], x[i]))), 0n)),
  }
}

// One two-vertex graph per layer. A vertex difference is constant on parallel edges.
function overlap(layers: unknown) {
  if (!Array.isArray(layers) || !layers.length || layers.length > 1024)
    throw Error('Expected 1 to 1024 layers')
  let raw = 0,
    residual = 0,
    count = 0
  const components = layers.map((values, i) => {
    if (
      !Array.isArray(values) ||
      !values.length ||
      (count += values.length) > 65536 ||
      values.some((x) => typeof x !== 'number' || !Number.isFinite(x))
    )
      throw Error('Expected nonempty finite edge lists, 65536 entries in total at most')
    let lo = 0,
      hi = 0,
      mean = 0
    for (const [j, v] of values.entries()) {
      if (v < values[lo]) lo = j
      if (v > values[hi]) hi = j
      mean += (v - mean) / (j + 1)
      raw = Math.hypot(raw, v)
    }
    let norm = 0
    for (const v of values) norm = Math.hypot(norm, v - mean)
    residual = Math.hypot(residual, norm)
    const gap = values[hi] - values[lo]
    if (![raw, residual, gap].every(Number.isFinite)) throw Error('Overlap overflow')
    return { layer: i, mean, norm, cycle: [hi, lo], gap }
  })
  return { raw, residual, components }
}

// Numeric block restrictions and exact affine gluing are separate operations.
export function localPatch(input: unknown) {
  if (!input || typeof input !== 'object' || Array.isArray(input))
    throw Error('Expected a patch object')
  const spec = input as Record<string, unknown>
  if (spec.mode === 'overlap') {
    if (Object.keys(spec).some((k) => k !== 'mode' && k !== 'layers'))
      throw Error('Unrecognized patch field')
    return overlap(spec.layers)
  }
  const { mode, weights, edges, protected: pins, energy, charts } = spec
  const keys =
    mode === 'offsets'
      ? ['mode', 'weights', 'edges', 'protected']
      : ['mode', 'energy', 'charts', 'protected']
  if (Object.keys(spec).some((k) => !keys.includes(k))) throw Error('Unrecognized patch field')
  if (mode === 'offsets') return glue(weights, edges, pins)
  if (
    mode !== 'blocks' ||
    !Array.isArray(energy) ||
    !energy.length ||
    energy.length > 65536 ||
    energy.some((x) => typeof x !== 'number' || !Number.isFinite(x) || x < 0) ||
    !Array.isArray(charts) ||
    !Array.isArray(pins)
  )
    throw Error('Expected finite block energies, charts and protected indices')
  const n = energy.length
  const locked = new Set(pins.map((i) => index(i, n)))
  const selected = new Set<number>()
  for (const chart of charts) {
    if (!Array.isArray(chart)) throw Error('Expected chart indices')
    for (const i of chart) selected.add(index(i, n))
  }
  const conflict = [...selected].filter((i) => locked.has(i))
  if (conflict.length) return { status: 'obstructed', conflict }
  const total = energy.reduce((s, x) => s + x, 0)
  if (!Number.isFinite(total)) throw Error('Block energy overflow')
  if (total > 0 && total / 2 === 0) throw Error('Block energy underflow')
  const order = energy
    .map((_, i) => i)
    .filter((i) => !locked.has(i))
    .sort((a, b) => energy[b] - energy[a] || a - b)
  const local: number[] = []
  let retained = 0
  for (const i of order) {
    if (retained >= total / 2) break
    local.push(i)
    retained += energy[i]
  }
  if (retained < total / 2) return { status: 'obstructed', reason: 'protected energy exceeds half' }
  return {
    status: 'compatible',
    local,
    union: [...selected].sort((a, b) => a - b),
    retained,
    total,
  }
}
