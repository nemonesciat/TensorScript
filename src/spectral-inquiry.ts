// Finite permutation operators only. Trace values are exact integers.
export type SpectralInput = {
  cycles: number[][]
  powers: number[]
  distances: number[]
  observations?: (number | null)[]
  prime?: number
  exponent?: number
}
function integer(x: number, lo: number, hi: number) {
  if (!Number.isSafeInteger(x) || x < lo || x > hi)
    throw Error('Expected integer in ' + lo + '..' + hi)
  return x
}
function list(xs: number[], max: number, lo: number, hi: number) {
  if (!Array.isArray(xs) || !xs.length || xs.length > max) throw Error('Invalid list length')
  for (const x of xs) integer(x, lo, hi)
}
function dimension(c: number[]) {
  list(c, 64, 1, 64)
  return integer(
    c.reduce((s, x) => s + x, 0),
    1,
    64,
  )
}
function moment(c: number[], k: number) {
  return c.reduce((s, d) => s + (k % d === 0 ? d : 0), 0)
}

// Recover cycle multiplicities by divisor inversion and det(I-tP) by two routes.
export function permutationSpectrum(c: number[]) {
  const n = dimension(c)
  const traces = Array.from({ length: n }, (_, i) => moment(c, i + 1))
  const recovered: number[] = []
  const coefficients = [1n]
  for (let k = 1; k <= n; k++) {
    const count = (traces[k - 1] - moment(recovered, k)) / k
    integer(count, 0, n)
    for (let j = 0; j < count; j++) recovered.push(k)
    let v = 0n
    for (let j = 1; j <= k; j++) v -= BigInt(traces[j - 1]) * coefficients[k - j]
    if (v % BigInt(k)) throw Error('Inexact Newton division')
    coefficients.push(v / BigInt(k))
  }
  const product = Array<bigint>(n + 1).fill(0n)
  product[0] = 1n
  for (const d of c) for (let i = n; i >= d; i--) product[i] -= product[i - d]
  if (
    product.some((v, i) => v !== coefficients[i]) ||
    recovered.join() !== [...c].sort((a, b) => a - b).join()
  )
    throw Error('Spectral transport failed')
  return {
    traces,
    recovered,
    determinantPolynomial: coefficients.map(String),
    parity: (n - c.length) % 2,
  }
}

export function tensorCycles(left: number[], right: number[]) {
  integer(dimension(left) * dimension(right), 1, 64)
  function gcd(a: number, b: number): number {
    return b ? gcd(b, a % b) : a
  }
  const cycles = left.flatMap((a) =>
    right.flatMap((b) => {
      const g = gcd(a, b)
      return Array<number>(g).fill((a * b) / g)
    }),
  )
  const spectrum = permutationSpectrum(cycles)
  if (spectrum.traces.some((v, j) => v !== moment(left, j + 1) * moment(right, j + 1)))
    throw Error('Product trace mismatch')
  return spectrum
}

type Plan = {
  cost: number
  goal?: number
  optimal?: number[]
  power?: number
  branches?: Record<string, Plan>
}
export function spectralInquiry(input: SpectralInput) {
  if (
    !input ||
    Object.keys(input).some(
      (k) => !['cycles', 'powers', 'distances', 'observations', 'prime', 'exponent'].includes(k),
    )
  )
    throw Error('Unknown spectral input')
  const { cycles, powers, distances, prime, exponent = 1 } = input
  if (!Array.isArray(cycles) || !cycles.length || cycles.length > 32)
    throw Error('Expected 1..32 candidates')
  const n = dimension(cycles[0])
  if (cycles.some((c) => dimension(c) !== n)) throw Error('Dimension mismatch')
  list(powers, 8, 1, 64)
  list(distances, 8, 0, 1000)
  const m = powers.length
  if (new Set(powers).size !== m || distances.length !== m)
    throw Error('One distance per distinct power')
  const obs = input.observations === undefined ? powers.map(() => null) : input.observations
  if (!Array.isArray(obs) || obs.length !== m) throw Error('Expected one trace or null per power')
  let modulus: number | null = null
  if (prime !== undefined) {
    integer(prime, 2, 997)
    for (let i = 2; i * i <= prime; i++) if (prime % i === 0) throw Error('Expected prime')
    modulus = prime ** integer(exponent, 1, 5)
  } else if (input.exponent !== undefined) throw Error('Missing prime')
  const project = (v: number) => (modulus === null ? v : v % modulus)
  for (const x of obs) if (x !== null) integer(x, 0, Math.min(n, (modulus ?? n + 1) - 1))
  const spectra = cycles.map(permutationSpectrum)
  const rows = cycles.map((c) => powers.map((k) => project(moment(c, k))))
  const bits = powers.map((_, j) => Math.ceil(Math.log2(new Set(rows.map((r) => r[j])).size)))
  const costs = powers.map((k, j) => k + distances[j] * bits[j])
  const ids = cycles
    .map((_, i) => i)
    .filter((i) => obs.every((x, j) => x === null || rows[i][j] === x))
  const base = { modulus, spectra, rows, bits, costs, remaining: ids.length }
  if (!ids.length) return { ...base, status: 'inconsistent' } as const
  const pairs = ids.flatMap((i) =>
    ids.filter((j) => j > i && spectra[i].parity !== spectra[j].parity).map((j) => [i, j]),
  )
  const blocked = pairs.filter(([i, j]) => rows[i].every((v, h) => v === rows[j][h]))
  if (blocked.length) {
    const [i, j] = blocked[0]
    const singlePowerRepairs = Array.from({ length: n }, (_, a) => a + 1).filter((k) =>
      blocked.every(([a, b]) => project(moment(cycles[a], k)) !== project(moment(cycles[b], k))),
    )
    return {
      ...base,
      status: 'impossible',
      witness: [i, j],
      common: rows[i],
      singlePowerRepairs,
    } as const
  }
  const memo = new Map<string, Plan>()
  function solve(group: number[]): Plan {
    const key = group.join()
    const cached = memo.get(key)
    if (cached) return cached
    const goal = spectra[group[0]].parity
    if (group.every((i) => spectra[i].parity === goal)) return { cost: 0, goal }
    let best: Plan = { cost: Infinity }
    for (let j = 0; j < m; j++) {
      const parts = new Map<number, number[]>()
      for (const i of group) {
        const v = rows[i][j]
        if (!parts.has(v)) parts.set(v, [])
        parts.get(v)!.push(i)
      }
      if (parts.size < 2) continue
      const branches: Record<string, Plan> = {}
      for (const [v, part] of parts) branches[v] = solve(part)
      const cost = costs[j] + Math.max(...Object.values(branches).map((p) => p.cost))
      if (cost < best.cost) best = { cost, power: powers[j], optimal: [powers[j]], branches }
      else if (cost === best.cost) best.optimal!.push(powers[j])
    }
    memo.set(key, best)
    return best
  }
  let fixedCost = Infinity,
    fixedPowers: number[] = []
  for (let mask = 0; mask < 1 << m; mask++) {
    const js = powers.map((_, j) => j).filter((j) => mask & (1 << j))
    const cost = js.reduce((s, j) => s + costs[j], 0)
    if (cost < fixedCost && pairs.every(([i, l]) => js.some((j) => rows[i][j] !== rows[l][j]))) {
      fixedCost = cost
      fixedPowers = js.map((j) => powers[j])
    }
  }
  // Optional local decoding. Only offer a bit when its lookup is single valued
  // over the complete remaining support, and a decision is still needed.
  const oneBit = powers.flatMap((power, j) => {
    if (!pairs.length || pairs.some(([i, l]) => rows[i][j] === rows[l][j])) return []
    const decoder = Object.fromEntries(ids.map((i) => [rows[i][j], spectra[i].parity]))
    return [{ power, decoder, cost: power + distances[j] }]
  })
  const plan = solve(ids)
  return {
    ...base,
    status: plan.goal === undefined ? 'ask' : 'known',
    plan,
    fixedCost,
    fixedPowers,
    oneBit,
  } as const
}
