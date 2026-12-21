import { isMinor, minors } from './minors.ts'
import { local } from './local.ts'
import { offsets } from './wire.ts'
import { dimensions, fail, literal, type Program, type Result } from './types.ts'
import { exact, plus, times, divide, oversized, numerator, type Exact } from './scalars.ts'

// Contractions and outer products share a row-major product. A covector has
// one row and a vector has one column. Shape alone never determines kind.
export function* factors(index: number, cols: number, inner: number) {
  const row = Math.floor(index / cols),
    col = index % cols
  for (let k = 0; k < inner; k++) yield [row * inner + k, k * cols + col] as const
}

function multiply(a: Exact[], b: Exact[], rows: number, cols: number) {
  const inner = a.length / rows
  return Array.from({ length: rows * cols }, (_, i) => {
    let value: Exact = 0n
    for (const [j, k] of factors(i, cols, inner)) value = plus(value, times(a[j], b[k]))
    return value
  })
}
export function executeValidated(p: Program): Result {
  const memory = new Map<string, Exact[]>()
  for (const node of p.nodes) {
    const { name, line, op, args } = node
    if (op === 'symbol')
      fail(
        line,
        'Formal maps need symbolic analysis. Supply concrete matrices before numerical execution or Lean export.',
      )
    let out: Exact[]
    if (literal(op)) out = args.map(exact)
    else if (node.wire) {
      const wire = node.wire,
        inputs = args.map((k) => memory.get(k)!),
        [r, c] = dimensions(p, node)
      out = Array.from({ length: r * c }, (_, i) => {
        let sum: Exact = 0n
        for (const indices of offsets(wire, i))
          sum = plus(
            sum,
            indices.reduce<Exact>((v, j, k) => times(v, inputs[k][j]), 1n),
          )
        return sum
      })
    } else {
      const [a, b] = args.map((s) => memory.get(s)!)
      if (isMinor(op))
        out = minors<Exact>(
          node,
          a,
          dimensions(
            p,
            p.nodes.find((v) => v.name === args[0])!,
          ),
          1n,
          (x) => times(-1n, x),
          times,
          plus,
        )
      else if (op === 'ord' || op === 'primePart')
        out = [local(numerator(a[0]), numerator(b[0]), line)[op]]
      else if (op === 'div') out = [divide(a[0], b[0], line)]
      else if (op === 'copy' || op === 'asRow' || op === 'asColumn') out = a.slice()
      else if (op === 'add' || op === 'sub')
        out = a.map((v, i) => plus(v, op === 'add' ? b[i] : times(-1n, b[i])))
      else if (op === 'trace') {
        const n = Math.sqrt(a.length)
        let sum: Exact = 0n
        for (let i = 0; i < n; i++) sum = plus(sum, a[i * n + i])
        out = [sum]
      } else out = multiply(a, b, ...dimensions(p, node))
    }
    if (out.some(oversized)) fail(line, name + ' exceeds 256 digits per component.')
    if (node.nonzeroLine && out[0] === 0n)
      fail(node.nonzeroLine, 'Assumption failed: ' + name + ' must be nonzero.')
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
