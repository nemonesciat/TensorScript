// A snapshot refers to one evaluated array. Identity alone never certifies a later evaluation.
export type TensorObservation = {
  id: string
  name: string
  shape: number[]
  values: number[]
  rows?: number[]
}
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
export function dyadic(x: number) {
  const bits = new DataView(new ArrayBuffer(8))
  bits.setFloat64(0, x)
  const u = bits.getBigUint64(0)
  const e = Number((u >> 52n) & 2047n)
  let m = (u & ((1n << 52n) - 1n)) + (e ? 1n << 52n : 0n),
    power = e ? e - 1075 : -1074
  if (!m) return { m: 0n, power: 0 }
  while (m % 2n === 0n) {
    m /= 2n
    power++
  }
  return { m: x < 0 ? -m : m, power }
}
export function fraction(n: bigint, d: bigint) {
  while (d > 1n && n % 2n === 0n) {
    n /= 2n
    d /= 2n
  }
  return d === 1n ? String(n) : n + '/' + d
}
export function observeTensor(input: TensorObservation) {
  const { id, name, shape, values } = input
  if (
    typeof id !== 'string' ||
    !id ||
    id.length > 128 ||
    typeof name !== 'string' ||
    !name ||
    name.length > 256 ||
    !Array.isArray(shape) ||
    shape.length > 8 ||
    shape.some((n) => !Number.isSafeInteger(n) || n < 1) ||
    !Array.isArray(values) ||
    values.length > 16384 ||
    values.length !== shape.reduce((a, b) => a * b, 1) ||
    values.some((x) => !Number.isFinite(x))
  )
    throw Error('Expected a named finite tensor with matching dimensions.')
  const n = shape.at(-1) ?? 1,
    count = values.length / n
  const rows = input.rows ?? (count > 1 ? [1, 2] : [1])
  if (
    !Array.isArray(rows) ||
    rows.length !== (count > 1 ? 2 : 1) ||
    new Set(rows).size !== rows.length ||
    rows.some((i) => !Number.isSafeInteger(i) || i < 1 || i > count)
  )
    throw Error('Choose distinct one-based rows in range.')
  if (n > 32) throw Error('Use a final axis of at most 32 coordinates for this certificate.')
  const offsets = rows.flatMap((i) => range(n).map((j) => (i - 1) * n + j))
  const parts = offsets.map((i) => dyadic(values[i]))
  const p = Math.min(0, ...parts.map((x) => x.power)),
    D = 1n << BigInt(-p)
  const z = parts.map((x) => x.m << BigInt(x.power - p))
  const a = z.slice(0, n),
    b = z.slice(n)
  const dot = (x: bigint[], y: bigint[]) => x.reduce((s, v, i) => s + v * y[i], 0n)
  const aa = dot(a, a)
  const snapshot = { id, name, shape: [...shape], rows: [...rows], values: [...values] }
  const base = {
    format: 'tensorscript/observation/1',
    snapshot,
    offsets,
    denominator: String(D),
    scaled: z.map(String),
  }
  if (!b.length)
    return {
      ...base,
      kind: 'squares' as const,
      result: fraction(aa, D * D),
      numerator: String(aa),
      costs: [{ method: 'Squares', reads: n, products: n, additions: n - 1 }],
    }
  const ab = dot(a, b),
    bb = dot(b, b)
  const pairs = range(n).flatMap((i) => range(i).map((j) => [j, i]))
  const minors = pairs.map(([i, j]) => a[i] * b[j] - a[j] * b[i])
  const gram = aa * bb - ab * ab
  if (gram !== dot(minors, minors)) throw Error('Inconsistent Gram witness.')
  return {
    ...base,
    kind: 'gram' as const,
    result: fraction(gram, D ** 4n),
    numerator: String(gram),
    dots: [aa, ab, bb].map(String),
    pairs,
    minors: minors.map(String),
    costs: [
      { method: 'Gram', reads: 2 * n, products: 3 * n + 2, additions: 3 * (n - 1) + 1 },
      {
        method: 'Minors',
        reads: n === 1 ? 0 : 2 * n,
        products: 3 * pairs.length,
        additions: Math.max(0, 2 * pairs.length - 1),
      },
    ],
  }
}
export function observationLean(input: TensorObservation) {
  const r = observeTensor(input),
    n = r.snapshot.shape.at(-1) ?? 1
  const x = r.scaled.map((v) => '(' + v + ')')
  const sum = (v: string[]) => '(' + (v.join(' + ') || '0') + ')'
  const dot = (i: number, j: number) => sum(range(n).map((k) => x[i + k] + ' * ' + x[j + k]))
  const head = '-- Exact scaled coordinates. Common denominator ' + r.denominator + '\n'
  if (r.kind === 'squares')
    return (
      head +
      'theorem sampleSquares : (' +
      dot(0, 0) +
      ' : Int) = ' +
      r.numerator +
      ' := by decide\n'
    )
  const minors = sum(
    r.pairs.map(
      ([i, j]) => '(' + x[i] + ' * ' + x[n + j] + ' - ' + x[j] + ' * ' + x[n + i] + ') ^ 2',
    ),
  )
  return (
    head +
    'theorem sampleGram : (' +
    dot(0, 0) +
    ' * ' +
    dot(n, n) +
    ' - ' +
    dot(0, n) +
    ' ^ 2 : Int) = ' +
    r.numerator +
    ' := by decide\n' +
    'theorem sampleMinors : (' +
    minors +
    ' : Int) = ' +
    r.numerator +
    ' := by decide\n'
  )
}
