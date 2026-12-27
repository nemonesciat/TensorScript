import {
  exact,
  plus,
  times,
  divide,
  oversized,
  rationalLiteral,
  type Exact,
} from './language/scalars.ts'
type M = Exact[][]
type V = Exact[]
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const zero = (n: number): V => range(n).map(() => 0n)
const unit = (n: number, j: number): V => range(n).map((i) => (i === j ? 1n : 0n))
const id = (n: number) => range(n).map((i) => unit(n, i))
const columns = (a: M) => range(a[0]?.length ?? 0).map((j) => a.map((r) => r[j]))
const strings = (a: M) => a.map((row) => row.map(String))
function bounded(x: Exact) {
  if (oversized(x)) throw Error('Rational work limit exceeded.')
  return x
}
const scale = (x: Exact, v: V) => v.map((y) => bounded(times(x, y)))
const add = (a: V, b: V) => a.map((x, i) => bounded(plus(x, b[i])))
const apply = (m: M, x: V) =>
  m.map((row) => bounded(row.reduce<Exact>((s, y, i) => plus(s, times(y, x[i])), 0n)))
const mul = (a: M, b: M) => columns(columns(b).map((x) => apply(a, x)))
const nonzero = (x: V) => x.some((v) => v !== 0n)
function equal(a: M, b: M, why: string) {
  if (JSON.stringify(strings(a)) !== JSON.stringify(strings(b))) throw Error(why)
}
function reduce(a: M) {
  const rows = a.map((r, i) => [...r, ...unit(a.length, i)]),
    pivots: number[] = []
  const n = a[0].length
  for (let j = 0; j < n; j++) {
    const i = pivots.length,
      k = rows.findIndex((r, t) => t >= i && r[j] !== 0n)
    if (k < 0) continue
    ;[rows[i], rows[k]] = [rows[k], rows[i]]
    rows[i] = scale(divide(1n, rows[i][j], 0), rows[i])
    for (const t of range(rows.length))
      if (t !== i && rows[t][j] !== 0n)
        rows[t] = add(rows[t], scale(times(-1n, rows[t][j]), rows[i]))
    pivots.push(j)
  }
  const kernel = range(n)
    .filter((j) => !pivots.includes(j))
    .map((j) => {
      const v = unit(n, j)
      pivots.forEach((k, i) => (v[k] = times(-1n, rows[i][j])))
      return v
    })
  return { kernel, pivots, transform: rows.map((r) => r.slice(n)) }
}
function quotient(n: number, subspace: M) {
  if (!subspace.length) return id(n)
  const all = [...subspace, ...id(n)]
  return reduce(columns(all))
    .pivots.filter((j) => j >= subspace.length)
    .map((j) => all[j])
}
type Complex = { name: string; dims: number[]; d: M[] }
type Arrow = { name: string; from: Complex; to: Complex; parts: M[] }
function analyze(c: Complex) {
  const { dims, d, name } = c
  const reductions = dims.map((n, i) => reduce(d[i] ?? [zero(n)]))
  const degrees = dims.map((dimension, i) => {
    const prev = d[i - 1],
      next = d[i]
    if (prev && next) {
      const failure = columns(mul(next, prev)).findIndex(nonzero)
      if (failure >= 0)
        throw Error(name + ' · d' + i + ' d' + (i - 1) + ' ≠ 0 on basis vector ' + (failure + 1))
    }
    const { kernel, pivots } = reductions[i]
    const lifts = pivots.map((j) => unit(dimension, j))
    const primitives = i ? reductions[i - 1].pivots.map((j) => unit(dims[i - 1], j)) : []
    const boundaries = primitives.map((x) => apply(prev, x))
    const candidates = [...boundaries, ...kernel]
    const representatives = candidates.length
      ? reduce(columns(candidates))
          .pivots.filter((j) => j >= boundaries.length)
          .map((j) => candidates[j])
      : []
    // Frame columns are B, chosen representatives for Z/B, then lifts of the next boundaries.
    const frame = columns([...boundaries, ...representatives, ...lifts])
    const inverse = reduce(frame).transform
    equal(mul(inverse, frame), id(dimension), 'Incomplete adapted basis')
    const dual = inverse.slice(boundaries.length, kernel.length)
    const image = lifts.map((v) => apply(next, v))
    return {
      degree: i,
      dimension,
      rank: pivots.length,
      betti: representatives.length,
      exact: !representatives.length,
      differential: next ?? [],
      kernel,
      image,
      cokernel: next ? quotient(dims[i + 1], image) : [],
      boundaries,
      primitives,
      representatives,
      dual,
      frame,
      inverse,
    }
  })
  const alternating = (v: number[]) => v.reduce((a, b, i) => a + (i % 2 ? -b : b), 0)
  const euler = alternating(dims)
  if (euler !== alternating(degrees.map((h) => h.betti))) throw Error('Euler mismatch.')
  return { name, euler, degrees }
}
type Analysis = ReturnType<typeof analyze>
function probe(c: Analysis, i: number, x: V) {
  const h = c.degrees[i],
    defect = apply(h.differential, x)
  const head = { name: c.name, degree: i, vector: x.map(String), defect: defect.map(String) }
  if (nonzero(defect)) return { ...head, status: 'not closed', coordinates: null }
  const coefficients = apply(h.inverse, x),
    coordinates = apply(h.dual, x)
  const primitive = h.primitives.reduce(
    (v, p, j) => add(v, scale(coefficients[j], p)),
    zero(c.degrees[i - 1]?.dimension ?? 0),
  )
  const j = coordinates.findIndex((v) => v !== 0n)
  return {
    ...head,
    status: j < 0 ? 'boundary' : 'survives',
    coordinates: coordinates.map(String),
    primitive: primitive.map(String),
    detector: h.dual[j]?.map(String),
    pairing: coordinates[j]?.toString(),
  }
}
function matrix(s: string, m: number, n: number, line: number) {
  const values = s.split(',').map((x) => exact(rationalLiteral(x.trim(), line)))
  if (values.length !== m * n)
    throw Error('Line ' + line + ' expects ' + m + ' × ' + n + ' row-major entries.')
  return range(m).map((i) => values.slice(i * n, i * n + n))
}
function serialize(c: Analysis) {
  return {
    ...c,
    degrees: c.degrees.map((h) => ({
      ...h,
      differential: strings(h.differential),
      frame: strings(h.frame),
      inverse: strings(h.inverse),
      kernel: strings(h.kernel),
      image: strings(h.image),
      cokernel: strings(h.cokernel),
      boundaries: strings(h.boundaries),
      primitives: strings(h.primitives),
      representatives: strings(h.representatives),
      dual: strings(h.dual),
    })),
  }
}
export function cohomology(source: string) {
  if (source.length > 32768) throw Error('Use at most 32768 characters.')
  const complexes = new Map<string, Complex>(),
    maps = new Map<string, Arrow>()
  const analyses = new Map<string, Analysis>()
  const probes: ReturnType<typeof probe>[] = [],
    homotopies: string[] = []
  const arrows: {
    name: string
    from: string
    to: string
    parts: string[][][]
    induced: string[][][]
    quasiIsomorphism: boolean
  }[] = []
  const lines = source
    .split('\n')
    .map((s, i) => ({ s: s.split('#')[0].trim(), line: i + 1 }))
    .filter((r) => r.s)
  if (lines.shift()?.s !== 'domain Rat') throw Error('Begin with domain Rat.')
  const get = (name: string) => {
    const c = complexes.get(name)
    if (!c) throw Error('Undeclared complex ' + name)
    return c
  }
  function part(tag: string, i: number, m: number, n: number) {
    const row = lines.shift()
    if (!row || !row.s.startsWith(tag + ' ' + i + ' = '))
      throw Error('Expected ' + tag + ' ' + i + ' = …')
    return matrix(row.s.slice(row.s.indexOf('=') + 1), m, n, row.line)
  }
  function put(c: Complex) {
    if (c.dims.length > 9 || c.dims.some((n) => !Number.isInteger(n) || n < 1 || n > 12))
      throw Error('Use 1–9 degrees of dimension 1–12.')
    if (complexes.size >= 12) throw Error('At most 12 complexes.')
    analyses.set(c.name, analyze(c))
    complexes.set(c.name, c)
  }
  while (lines.length) {
    const { s, line } = lines.shift()!
    const match = /^(complex|sum|map|homotopy|probe) ([A-Za-z]\w*) *(.*?)$/.exec(s)
    if (!match) throw Error('Line ' + line + ': expected complex, sum, probe, map or homotopy.')
    const [, op, name, tail] = match
    if (op !== 'probe' && (complexes.has(name) || maps.has(name) || homotopies.includes(name)))
      throw Error('Duplicate name ' + name)
    if (op === 'complex' && /^= *\d+( *, *\d+)*$/.test(tail)) {
      const dims = tail.slice(1).split(',').map(Number)
      if (dims.length > 9 || dims.some((n) => n < 1 || n > 12))
        throw Error('Use 1–9 degrees of dimension 1–12.')
      put({ name, dims, d: dims.slice(1).map((m, i) => part('d', i, m, dims[i])) })
    } else if (op === 'sum' && /^= *\w+ *\+ *\w+$/.test(tail)) {
      const [a, b] = tail
        .slice(1)
        .split('+')
        .map((x) => get(x.trim()))
      if (a.dims.length !== b.dims.length) throw Error('Use equal degree ranges.')
      put({
        name,
        dims: a.dims.map((n, i) => n + b.dims[i]),
        d: a.d.map((m, i) => [
          ...m.map((r) => [...r, ...zero(b.dims[i])]),
          ...b.d[i].map((r) => [...zero(a.dims[i]), ...r]),
        ]),
      })
    } else if (op === 'probe' && /^\d+ *=/.test(tail)) {
      const i = Number(tail.split('=')[0]),
        n = get(name).dims[i]
      if (!n) throw Error('Invalid probe degree.')
      probes.push(
        probe(analyses.get(name)!, i, matrix(tail.slice(tail.indexOf('=') + 1), 1, n, line)[0]),
      )
    } else if (op === 'map' && /^: *\w+ *-> *\w+$/.test(tail)) {
      const [a, b] = tail
        .slice(1)
        .split('->')
        .map((x) => get(x.trim()))
      if (a.dims.length !== b.dims.length) throw Error('Use equal degree ranges.')
      const parts = a.dims.map((n, i) => part('f', i, b.dims[i], n))
      let quasiIsomorphism = true
      const induced = parts.map((f, i) => {
        if (a.d[i])
          equal(
            mul(b.d[i], f),
            mul(parts[i + 1], a.d[i]),
            name + ' fails to commute at degree ' + i,
          )
        const u = analyses.get(a.name)!.degrees[i],
          v = analyses.get(b.name)!.degrees[i]
        const vectors = u.representatives.map((x) => apply(v.dual, apply(f, x)))
        const rows = v.dual.map((_, j) => vectors.map((x) => x[j]))
        if (u.betti !== v.betti || (rows.length && reduce(rows).pivots.length !== u.betti))
          quasiIsomorphism = false
        return strings(rows)
      })
      maps.set(name, { name, from: a, to: b, parts })
      arrows.push({
        name,
        from: a.name,
        to: b.name,
        parts: parts.map(strings),
        induced,
        quasiIsomorphism,
      })
    } else if (op === 'homotopy' && /^: *\w+ *~ *\w+$/.test(tail)) {
      const [f, g] = tail
        .slice(1)
        .split('~')
        .map((x) => maps.get(x.trim()))
      if (!f || !g || f.from !== g.from || f.to !== g.to)
        throw Error('Homotopy needs parallel maps.')
      const { from: a, to: b } = f
      const h = a.dims.map((n, i) => (i ? part('h', i, b.dims[i - 1], n) : []))
      f.parts.forEach((m, i) => {
        const left = i ? mul(b.d[i - 1], h[i]) : null,
          right = a.d[i] ? mul(h[i + 1], a.d[i]) : null
        equal(
          m,
          g.parts[i].map((r, j) =>
            add(add(r, left?.[j] ?? zero(r.length)), right?.[j] ?? zero(r.length)),
          ),
          name + ' fails f − g = dh + hd at degree ' + i,
        )
      })
      homotopies.push(name)
    } else throw Error('Malformed ' + op + ' on line ' + line)
  }
  if (!complexes.size) throw Error('Declare a complex.')
  return {
    format: 'tensorscript/cohomology/1',
    complexes: [...analyses.values()].map(serialize),
    probes,
    arrows,
    homotopies,
  }
}
