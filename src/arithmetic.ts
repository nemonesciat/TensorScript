// Integral presentations. Rows are outputs. All public matrices use decimal strings.
type Matrix = bigint[][]
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const abs = (x: bigint) => (x < 0n ? -x : x)
const mod = (x: bigint, q: bigint) => ((x % q) + q) % q
const strings = (a: Matrix) => a.map((r) => r.map(String))
const transpose = (a: Matrix) => a[0].map((_, j) => a.map((r) => r[j]))
const eye = (n: number) => range(n).map((i) => range(n).map((j) => BigInt(i === j)))
function apply(a: Matrix, x: bigint[]) {
  return a.map((r) => r.reduce((s, v, j) => s + v * x[j], 0n))
}
function mul(a: Matrix, b: Matrix) {
  return transpose(transpose(b).map((v) => apply(a, v)))
}
function check(a: Matrix, b: Matrix) {
  if (JSON.stringify(strings(a)) !== JSON.stringify(strings(b)))
    throw Error('Integral witness failed.')
}
function read(rows: string[][]) {
  const n = rows[0]?.length
  if (!n || n > 12 || rows.length > 12 || rows.some((r) => r.length !== n))
    throw Error('Use a rectangular matrix with 1–12 rows and columns.')
  return rows.map((row) =>
    row.map((x) => {
      if (typeof x !== 'string' || !/^[-+]?\d{1,24}$/.test(x))
        throw Error('Use integer entries of at most 24 digits.')
      return BigInt(x)
    }),
  )
}

// Track elementary operations and their inverses, including the dual action on columns.
function normal(a: Matrix, hermite = false) {
  let d = a.map((r) => r.slice())
  const m = a.length,
    n = a[0].length,
    u = eye(m),
    v = eye(n),
    ui = eye(m),
    vi = eye(n)
  let fuel = 20000,
    sign = 1
  function move(col: boolean, i: number, j: number, k?: bigint) {
    if (--fuel < 0) throw Error('Normal form operation limit reached.')
    const swap = k === undefined
    if (swap && i === j) return
    if (swap || i === j) sign *= -1
    function act(b: Matrix, columns: boolean, inverse = false) {
      let x = i,
        y = j,
        c = k ?? 0n
      if (inverse && !swap && i !== j) {
        x = j
        y = i
        c = -c
      }
      const t = columns ? transpose(b) : b
      if (swap) [t[x], t[y]] = [t[y], t[x]]
      else
        t[x] = t[x].map((z, h) => {
          const w = z + c * t[y][h]
          if (abs(w) >= 10n ** 512n) throw Error('Intermediate coefficients exceed 512 digits.')
          return w
        })
      if (columns) b.splice(0, b.length, ...transpose(t))
    }
    act(d, col)
    act(col ? v : u, col)
    act(col ? vi : ui, !col, true)
  }
  // Clear a column by Euclidean division, optionally alternating with row clearing.
  let h = 0
  for (let j = 0; j < n && h < m; j++) {
    let i = d.findIndex((r, l) => l >= h && r[j] !== 0n)
    if (i < 0 && !hermite) {
      const c = range(n).find((t) => t > j && d.some((r, l) => l >= h && r[t] !== 0n))
      if (c === undefined) break
      move(true, j, c)
      i = d.findIndex((r, l) => l >= h && r[j] !== 0n)
    }
    if (i < 0) continue
    move(false, h, i)
    while (true) {
      if (d[h][j] < 0n) move(false, h, h, -2n)
      const below = d.findIndex((r, l) => l > h && r[j] !== 0n)
      if (below >= 0) {
        move(false, below, h, -(d[below][j] / d[h][j]))
        if (d[below][j]) move(false, h, below)
        continue
      }
      if (hermite) {
        for (let l = 0; l < h; l++) move(false, l, h, (mod(d[l][j], d[h][j]) - d[l][j]) / d[h][j])
        break
      }
      const right = d[h].findIndex((z, t) => t > j && z !== 0n)
      if (right >= 0) {
        move(true, right, j, -(d[h][right] / d[h][j]))
        if (d[h][right]) move(true, j, right)
        continue
      }
      // Force the pivot to divide the entire remaining block before freezing it.
      const bad = d.findIndex((r, l) => l > h && r.some((z, t) => t > j && z % d[h][j] !== 0n))
      if (bad < 0) break
      move(false, h, bad, 1n)
    }
    h++
  }
  check(mul(u, ui), eye(m))
  check(mul(v, vi), eye(n))
  check(mul(mul(u, a), v), d)
  return { d, u, v, ui, vi, rank: h, sign }
}
function valuation(z: bigint, p: bigint) {
  if (!z) return null
  let e = 0
  while (z % p === 0n) {
    z /= p
    e++
  }
  return e
}
function inverse(x: bigint, q: bigint) {
  let a = q,
    b = mod(x, q),
    s = 0n,
    t = 1n
  while (b) {
    const k = a / b
    ;[a, b] = [b, a - k * b]
    ;[s, t] = [t, s - k * t]
  }
  if (a !== 1n) throw Error('Expected a unit.')
  return mod(s, q)
}
function prime(p: number) {
  if (!Number.isInteger(p) || p < 2 || p > 1000000)
    throw Error('Choose a prime from 2 through 1,000,000.')
  for (let i = 2; i * i <= p; i++)
    if (p % i === 0) throw Error(p + ' is composite. Choose a prime.')
  return BigInt(p)
}
export function integralModule(rows: string[][]) {
  const a = read(rows),
    m = a.length,
    n = a[0].length
  const { d, u, v, ui, vi, rank, sign } = normal(a)
  const h = normal(transpose(a), true)
  const diag = range(rank).map((i) => d[i][i])
  if (diag.some((x, i) => x <= 0n || (i > 0 && x % diag[i - 1] !== 0n)))
    throw Error('Invalid Smith factors.')
  const index = diag.reduce((x, y) => x * y, 1n)
  return {
    matrix: strings(a),
    rank,
    smith: strings(d),
    left: strings(u),
    right: strings(v),
    leftInverse: strings(ui),
    rightInverse: strings(vi),
    factors: diag.map(String),
    determinant: m === n ? String(rank === m ? BigInt(sign) * index : 0n) : null,
    kernel: strings(transpose(v).slice(rank)),
    freeRank: m - rank,
    torsion: diag.filter((x) => x > 1n).map(String),
    index: m === rank ? String(index) : null,
    saturationIndex: String(index),
    hermite: strings(transpose(h.d)),
    hermiteChange: strings(transpose(h.u)),
    hermiteInverse: strings(transpose(h.ui)),
    latticeBasis: strings(h.d.slice(0, rank)),
  }
}
export function localModule(
  global: ReturnType<typeof integralModule>,
  p: number,
  k: number,
  target?: string[],
) {
  const base = prime(p)
  if (!Number.isInteger(k) || k < 1 || k > 32) throw Error('Choose an exponent from 1 to 32.')
  const q = base ** BigInt(k),
    m = global.matrix.length,
    n = global.matrix[0].length
  const vals = global.factors.map((x) => valuation(BigInt(x), base)!)
  const lengths = vals.map((e) => Math.min(k, e)),
    loss = lengths.reduce((s, e) => s + e, 0)
  const local = range(n).map((i) => lengths[i] ?? k)
  const matrix = global.matrix.map((row) => row.map((x) => String(mod(BigInt(x), q))))
  const generators = local.flatMap((e, i) =>
    e
      ? [
          {
            order: String(base ** BigInt(e)),
            vector: global.right.map((row) =>
              String(mod(BigInt(row[i]) * base ** BigInt(k - e), q)),
            ),
          },
        ]
      : [],
  )
  const report = {
    p,
    k,
    modulus: String(q),
    matrix,
    valuations: vals,
    fieldRank: vals.filter((e) => !e).length,
    torsionLength: vals.reduce((s, e) => s + e, 0),
    primary: vals.filter((e) => e > 0).map((e) => String(base ** BigInt(e))),
    kernelSize: String(base ** BigInt(loss + k * (n - global.rank))),
    imageSize: String(base ** BigInt(k * global.rank - loss)),
    cokernelSize: String(base ** BigInt(loss + k * global.freeRank)),
    generators,
    visibleLoss: loss,
  }
  if (!target) return { ...report, probe: null }
  if (target.length !== m) throw Error('One target coordinate per output row required.')
  const b = read([target])[0],
    y = apply(
      global.left.map((r) => r.map(BigInt)),
      b,
    )
  const bad = y.findIndex((z, i) => z % base ** BigInt(lengths[i] ?? k) !== 0n)
  const integral = y.every((z, i) =>
    i < global.rank ? z % BigInt(global.factors[i]) === 0n : z === 0n,
  )
  if (bad >= 0) {
    const divisor = base ** BigInt(lengths[bad] ?? k)
    return {
      ...report,
      probe: {
        integral,
        solution: null,
        divisor: String(divisor),
        witness: global.left[bad],
        residue: String(mod(y[bad], divisor)),
      },
    }
  }
  const x = local.map((e, i) => {
    if (e === k) return 0n
    const g = base ** BigInt(e)
    return (y[i] / g) * inverse(BigInt(global.factors[i]) / g, q / g)
  })
  const solution = apply(
    global.right.map((row) => row.map(BigInt)),
    x,
  ).map((z) => mod(z, q))
  if (
    apply(
      matrix.map((r) => r.map(BigInt)),
      solution,
    ).some((z, i) => mod(z - b[i], q) !== 0n)
  )
    throw Error('Solution failed verification.')
  return { ...report, probe: { integral, solution: solution.map(String) } }
}
export function arithmetic(rows: string[][], p: number, k: number, target?: string[]) {
  const global = integralModule(rows)
  return {
    format: 'tensorscript/arithmetic/1',
    global,
    local: localModule(global, p, k, target),
    target,
  }
}

// Columns after the outgoing Smith pivots freely generate the integral kernel.
// Write the preceding differential in that basis before presenting the quotient.
export function integralDegree(
  n: number,
  incoming: string[][],
  outgoing: string[][],
  p: number,
  k: number,
) {
  if (!Number.isInteger(n) || n < 1 || n > 12) throw Error('Invalid cochain dimension.')
  const before = incoming.length ? incoming : range(n).map(() => ['0'])
  const after = outgoing.length ? outgoing : [range(n).map(() => '0')]
  if (before.length !== n || after[0].length !== n)
    throw Error('Incompatible adjacent differentials.')
  const left = integralModule(before),
    right = integralModule(after)
  const transformed = mul(
    right.rightInverse.map((row) => row.map(BigInt)),
    read(before),
  )
  if (transformed.slice(0, right.rank).some((r) => r.some(Boolean)))
    throw Error('The consecutive maps do not compose to zero.')
  const coords = strings(transformed.slice(right.rank))
  const quotient = coords.length ? integralModule(coords) : null
  const reducedSize =
    BigInt(localModule(right, p, k).kernelSize) / BigInt(localModule(left, p, k).imageSize)
  const freeRank = quotient?.freeRank ?? 0,
    torsion = quotient?.torsion ?? []
  const baseChangedSize = quotient ? localModule(quotient, p, k).cokernelSize : '1'
  return {
    p,
    k,
    freeRank,
    torsion,
    kernel: right.kernel,
    coordinates: coords,
    baseChangedSize,
    reducedSize: String(reducedSize),
  }
}
