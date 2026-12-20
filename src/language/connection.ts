import { fail, axesOf } from './types.ts'
import { annotation } from './syntax.ts'

type Factor = { name: string; indices: string[] }
type Term = { sign: number; factors: Factor[] }
type Stage = { rule: string; terms: string[] }
const show = (t: Term) =>
  (t.sign < 0 ? '- ' : '+ ') +
  t.factors.map((f) => f.name + '[' + f.indices.join(',') + ']').join(' ')
const factor = (name: string, ...indices: string[]): Factor => ({ name, indices })
const lower = /^_[a-zA-Z]\w{0,15}$/

// In a coordinate frame A^p_qi is the matrix in direction i.
// Derivative axes are appended, innermost first.
export function expandConnection(source: string) {
  if (source.length > 32768) fail(0, 'Limit abstract source to 32768 characters.')
  const lines = source.split(/\r?\n/).map((s) => s.split('#')[0].trim())
  const steps: { name: string; line: number; stages: Stage[] }[] = []
  const spaces: string[] = [],
    types = new Map<string, string[]>(),
    jets = new Map<string, string[]>()
  const declarations: string[] = [],
    rules: string[] = [],
    body: string[] = []
  let A = '',
    base = '',
    fibre = '',
    line = 0
  function jet(name: string) {
    const d = 'd' + name
    if (!jets.has(d)) {
      const axes = types.get(name) ?? jets.get(name)
      if (!axes || types.has(d)) fail(line, 'Missing field or reserved derivative name ' + d)
      jets.set(d, [...axes, base + '*'])
    }
    return d
  }
  for (const [i, s] of lines.entries()) {
    line = i + 1
    if (!s) continue
    const space = /^abstract\s+(\w+)$/.exec(s)
    if (space && !body.length) {
      spaces.push(space[1])
      declarations.push(s)
      continue
    }
    const conn = /^connection\s+(\w+)\s*:\s*(\w+)\s+over\s+(\w+)$/.exec(s)
    if (conn && !body.length) {
      if (A || !spaces.includes(conn[2]) || !spaces.includes(conn[3]))
        fail(line, 'Declare one connection after its spaces.')
      ;[, A, fibre, base] = conn
      types.set(A, [fibre, fibre + '*', base + '*'])
      declarations.push('symbol ' + A + ' : [' + types.get(A)!.join(' ') + ']')
      jet(A)
      jet('d' + A)
      continue
    }
    const field = /^symbol\s+(\w+)\s*:\s*(.+)$/.exec(s)
    if (field && !body.length) {
      types.set(
        field[1],
        axesOf(
          annotation(
            field[2],
            line,
            spaces.map((name) => ({ name, line, dimension: 1 })),
          ),
        ),
      )
      declarations.push(s)
      continue
    }
    const assumption = /^assume\s+(torsionFree|commuting)\(\s*(\w+)\s*\)$/.exec(s)
    if (assumption && !body.length) {
      if (!A || assumption[2] !== A) fail(line, 'Name the declared connection.')
      if (assumption[1] === 'torsionFree') {
        if (base !== fibre) fail(line, 'Torsion freedom requires a tangent connection.')
        for (const name of [A, 'd' + A, 'dd' + A]) rules.push('assume symmetric(' + name + ',2,3)')
      } else rules.push('assume symmetric(dd' + A + ',4,5)')
      continue
    }
    if (s.startsWith('assume ') && !body.length) {
      rules.push(s)
      continue
    }
    const eq = /^(\w+)\s*=\s*(.+)$/.exec(s)
    if (!eq || !/^(curvature|covariant|exterior)\s*\(/.test(eq[2])) {
      body.push(s)
      continue
    }
    if (!A) fail(line, 'Declare a connection before using it.')
    const [, name, rhs] = eq,
      stages: Stage[] = []
    const used = new Set(rhs.match(/[a-zA-Z]\w*/g))
    let serial = 0
    function dummy() {
      while (used.has('m' + serial)) serial++
      return 'm' + serial++
    }
    const derivative = /^(covariant|exterior)\s*\(\s*(\w+)\s*,\s*(_\w+)\s*,\s*(.+)\)$/.exec(rhs)
    if (derivative && (derivative[2] !== A || !lower.test(derivative[3])))
      fail(line, 'Expected the connection and a lower derivative index.')
    const input = derivative ? derivative[4].trim() : rhs
    const curvature =
      /^curvature\s*\(\s*(\w+)\s*,\s*(\^\w+)\s*,\s*(_\w+)\s*,\s*(_\w+)\s*,\s*(_\w+)\s*\)$/.exec(
        input,
      )
    const exterior = derivative?.[1] === 'exterior'
    let terms: Term[] = []
    if (curvature) {
      const [, a, p, q, j, k] = curvature
      if (a !== A) fail(line, 'Unknown curvature connection.')
      const m = dummy()
      terms = [
        { sign: 1, factors: [factor(jet(A), p, q, k, j)] },
        { sign: -1, factors: [factor(jet(A), p, q, j, k)] },
        { sign: 1, factors: [factor(A, p, '_' + m, j), factor(A, '^' + m, q, k)] },
        { sign: -1, factors: [factor(A, p, '_' + m, k), factor(A, '^' + m, q, j)] },
      ]
      stages.push({ rule: 'Curvature · ∂ⱼAₖ − ∂ₖAⱼ + AⱼAₖ − AₖAⱼ', terms: terms.map(show) })
    } else {
      if (!derivative || exterior) fail(line, 'Expected curvature(A,^p,_q,_j,_k).')
      const factors: Factor[] = []
      let rest = input
      while (rest) {
        const f = /^(\w+)\[([^\]]*)\]/.exec(rest)
        if (!f || !types.has(f[1]) || f[1] === A)
          fail(line, 'Use declared tensor fields in the product.')
        const indices = f[2].trim() ? f[2].split(',').map((x) => x.trim()) : []
        if (
          types.get(f[1])!.length !== indices.length ||
          indices.some((x) => !/^[_^][a-zA-Z]\w{0,15}$/.test(x))
        )
          fail(line, 'Check field indices.')
        factors.push({ name: f[1], indices })
        rest = rest.slice(f[0].length).trim()
      }
      if (!factors.length || factors.length > 5) fail(line, 'Differentiate one to five factors.')
      terms = [{ sign: 1, factors }]
    }
    if (derivative) {
      const dir = derivative[3],
        out: Term[] = []
      const add = (rule: string, batch: Term[]) => {
        out.push(...batch)
        stages.push({ rule, terms: batch.map(show) })
      }
      add(
        'Partial derivative · product rule',
        terms.flatMap((t) =>
          t.factors.map((_, index) => ({
            sign: t.sign,
            factors: t.factors.map((f, j) =>
              j === index ? factor(jet(f.name), ...f.indices, dir) : f,
            ),
          })),
        ),
      )
      // Correct only the external slots of curvature, never the connection
      // factors introduced by its coordinate expansion.
      const slots = curvature
        ? curvature.slice(2, exterior ? 4 : 6)
        : terms[0].factors.flatMap((f) => f.indices)
      const axes = curvature
        ? [fibre, fibre + '*', base + '*', base + '*'].slice(0, slots.length)
        : terms[0].factors.flatMap((f) => types.get(f.name)!)
      if (axes.some((x) => x.replace('*', '') !== fibre))
        fail(
          line,
          'Full differentiation needs a connection on every slot. Use exterior for fibre curvature.',
        )
      slots.forEach((v, index) => {
        const upper = v[0] === '^',
          m = dummy()
        if (upper === axes[index].endsWith('*')) fail(line, 'Wrong slot variance.')
        // The same signed slot must occur exactly once in each product.
        const batch = terms.map((t) => {
          let hits = 0
          const factors = t.factors.map((f) =>
            factor(
              f.name,
              ...f.indices.map((x) => {
                if (x !== v) return x
                hits++
                return x[0] + m
              }),
            ),
          )
          if (hits !== 1) fail(line, 'Use distinct labels for slots of equal variance.')
          const connection = upper ? factor(A, v, '_' + m, dir) : factor(A, '^' + m, v, dir)
          return { sign: t.sign * (upper ? 1 : -1), factors: [connection, ...factors] }
        })
        add((upper ? 'Upper slot · +A ' : 'Lower slot · −A ') + v, batch)
      })
      terms = out
    }
    steps.push({ name, line, stages })
    body.push(name + ' = ' + terms.map(show).join(' ').replace(/^\+ /, ''))
  }
  if (!A) fail(0, 'Expected a connection.')
  const expanded = [
    ...declarations,
    ...[...jets].map(([n, axes]) => 'symbol ' + n + ' : [' + axes.join(' ') + ']'),
    ...rules,
    ...body,
  ].join('\n')
  return { expanded, steps, connection: { name: A, base, fibre } }
}
