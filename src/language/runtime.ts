import { local } from './local.ts'
import { offsets } from './wire.ts'
import { dimensions, fail, literal, type Program, type Result } from './types.ts'
const bound = 10n ** 256n

// Contractions and outer products share a row-major product. A covector has
// one row and a vector has one column. Shape alone never determines kind.
export function* factors(index: number, cols: number, inner: number) {
  const row = Math.floor(index / cols),
    col = index % cols
  for (let k = 0; k < inner; k++) yield [row * inner + k, k * cols + col] as const
}

function multiply(a: bigint[], b: bigint[], rows: number, cols: number) {
  const inner = a.length / rows
  return Array.from({ length: rows * cols }, (_, i) => {
    let value = 0n
    for (const [j, k] of factors(i, cols, inner)) value += a[j] * b[k]
    return value
  })
}
export function executeValidated(p: Program): Result {
  const memory = new Map<string, bigint[]>()
  for (const node of p.nodes) {
    const { name, line, op, args } = node
    if (op === 'symbol')
      fail(
        line,
        'Formal maps need symbolic analysis. Supply concrete matrices before numerical execution or Lean export.',
      )
    let out: bigint[]
    if (literal(op)) out = args.map((s) => BigInt(s))
    else if (node.wire) {
      const wire = node.wire,
        inputs = args.map((k) => memory.get(k)!),
        [r, c] = dimensions(p, node)
      out = Array.from({ length: r * c }, (_, i) => {
        let sum = 0n
        for (const indices of offsets(wire, i))
          sum += indices.reduce((v, j, k) => v * inputs[k][j], 1n)
        return sum
      })
    } else {
      const [a, b] = args.map((s) => memory.get(s)!)
      if (op === 'ord' || op === 'primePart') out = [local(a[0], b[0], line)[op]]
      else if (op === 'copy' || op === 'asRow' || op === 'asColumn') out = a.slice()
      else if (op === 'add' || op === 'sub')
        out = a.map((v, i) => (op === 'add' ? v + b[i] : v - b[i]))
      else if (op === 'trace') {
        const n = Math.sqrt(a.length)
        let sum = 0n
        for (let i = 0; i < n; i++) sum += a[i * n + i]
        out = [sum]
      } else out = multiply(a, b, ...dimensions(p, node))
    }
    if (out.some((n) => n >= bound || n <= -bound))
      fail(line, name + ' exceeds 256 digits per component.')
    memory.set(name, out)
  }
  const values = Object.fromEntries([...memory].map(([key, v]) => [key, v.map(String)]))
  return {
    values,
    checks: p.checks.map(({ left, right, quantifier }) =>
      values[left][quantifier === 'exists' ? 'some' : 'every']((x, i) => x === values[right][i]),
    ),
  }
}
