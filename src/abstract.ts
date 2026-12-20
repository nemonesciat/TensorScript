import { parseAbstract, type Factor } from './language/abstract.ts'
import { fail } from './language/types.ts'

function permutations(names: string[]): string[][] {
  if (!names.length) return [[]]
  return names.flatMap((x) => permutations(names.filter((y) => x !== y)).map((row) => [x, ...row]))
}

// Products of indexed scalar entries commute. Only bound names can be renamed.
function key(factors: Factor[]) {
  const names = factors.flatMap((f) => f.indices.map((v) => v.slice(1)))
  const pairs = names.filter((x, i) => names.indexOf(x) !== i)
  return permutations(pairs)
    .map((order) =>
      factors
        .map(
          (f) =>
            f.name +
            '[' +
            f.indices
              .map((v) => {
                const j = order.indexOf(v.slice(1))
                return j < 0 ? v : v[0] + '$' + (j + 1)
              })
              .join(',') +
            ']',
        )
        .sort()
        .join(' '),
    )
    .sort()[0]
}

type Row = Map<string, bigint>
function plus(row: Row, k: string, v: bigint) {
  const n = (row.get(k) ?? 0n) + v
  if (n) row.set(k, n)
  else row.delete(k)
}
function gcd(a: bigint, b: bigint): bigint {
  return b ? gcd(b, a % b) : a < 0n ? -a : a
}
function describe(row: Row, den: bigint) {
  return [...row]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([term, n]) => {
      const d = gcd(n, den)
      return { term, coefficient: String(n / d) + (den === d ? '' : '/' + String(den / d)) }
    })
}

// Integer elimination with explicit denominators. The field has characteristic zero.
export function abstractReason(source: string) {
  const graph = parseAbstract(source)
  const orbit = new Map<string, Factor[]>(),
    relations: { line: number; row: Row }[] = []
  let budget = 500000
  function add(factors: Factor[]) {
    const id = key(factors)
    if (!orbit.has(id)) orbit.set(id, factors)
    if (orbit.size > 256) fail(0, 'Orbit exceeds 256 products. Split the calculation.')
    return id
  }
  const initial = graph.goal.map(({ name, weight }) => {
    const node = graph.nodes.find((n) => n.name === name)!
    const row: Row = new Map()
    for (const { sign, factors } of node.terms) plus(row, add(factors), BigInt(sign * weight))
    return { name, weight, row }
  })
  const seen = new Set<string>()
  for (const [id, factors] of orbit) {
    factors.forEach((factor, i) => {
      for (const rule of graph.rules) {
        if (factor.name !== rule.name) continue
        const row: Row = new Map([[id, 1n]])
        const slots = rule.slots.map((j) => j - 1)
        for (let shift = 1; shift < slots.length; shift++) {
          const indices = factor.indices.slice()
          slots.forEach((j, k) => (indices[j] = factor.indices[slots[(k + shift) % slots.length]]))
          const next = factors.slice()
          next[i] = { ...factor, indices }
          plus(row, add(next), rule.kind === 'symmetric' ? -1n : 1n)
        }
        const fingerprint = JSON.stringify(describe(row, 1n))
        if (row.size && !seen.has(fingerprint)) {
          relations.push({ line: rule.line, row })
          seen.add(fingerprint)
        }
      }
    })
  }
  const basis = new Map<string, { row: Row; index: number; parents: string[] }>()
  function reduce(input: Row) {
    const row: Row = new Map(input)
    let den = 1n
    const steps: string[] = []
    for (const [pivot, b] of basis) {
      const v = row.get(pivot)
      if (!v) continue
      budget -= row.size + b.row.size
      if (budget < 0) fail(0, 'Reduction work limit exceeded.')
      const p = b.row.get(pivot)!
      for (const [k, n] of row) row.set(k, n * p)
      den *= p
      for (const [k, n] of b.row) plus(row, k, -n * v)
      const d = [...row.values()].reduce(gcd, den < 0n ? -den : den) * (den < 0n ? -1n : 1n)
      den /= d
      for (const [k, n] of row) row.set(k, n / d)
      if (den.toString().length > 128 || [...row.values()].some((n) => n.toString().length > 128))
        fail(0, 'Coefficient limit exceeded.')
      steps.push(pivot)
    }
    return { row, den, steps }
  }
  for (const [index, { row }] of relations.entries()) {
    const { row: reduced, steps: parents } = reduce(row)
    if (reduced.size) basis.set([...reduced.keys()].sort()[0], { index, parents, row: reduced })
  }
  const sum: Row = new Map()
  const contributions = initial.map(({ name, weight, row }) => {
    for (const [k, v] of row) plus(sum, k, v)
    const normal = reduce(row),
      partial = reduce(sum)
    return {
      name,
      weight,
      input: describe(row, 1n),
      normal: describe(normal.row, normal.den),
      steps: normal.steps,
      partial: describe(partial.row, partial.den),
    }
  })
  const used = new Set<number>()
  function visit(pivot: string) {
    const b = basis.get(pivot)!
    if (used.has(b.index)) return
    used.add(b.index)
    b.parents.forEach(visit)
  }
  reduce(sum).steps.forEach(visit)
  const residual = contributions.at(-1)!.partial
  return {
    graph,
    products: orbit.size,
    rank: basis.size,
    usedRelations: [...used].sort((a, b) => a - b),
    relations: relations.map((r) => ({ line: r.line, terms: describe(r.row, 1n) })),
    contributions,
    residual,
    closed: !residual.length,
  }
}
