import { compile } from './core.ts'
import { axesOf, slotsOf, type Wire } from './language/types.ts'
import { offsets, coordinates } from './language/wire.ts'

export type Factor = { name: string; axes: string[]; ids: string[] }
export type Diagram = { spaces: Record<string, number>; factors: Factor[]; free: string[] }
export function signed(axis: string, id: string) {
  return (axis.endsWith('*') ? '_' : '^') + id
}
export function boundary(d: Diagram) {
  return d.free.map((id) => {
    const f = d.factors.find((f) => f.ids.includes(id))
    if (!f) throw Error('Missing free port ' + id)
    return f.axes[f.ids.indexOf(id)]
  })
}
export function expression(d: Diagram) {
  return (
    d.factors
      .map((f) => f.name + '[' + f.ids.map((id, j) => signed(f.axes[j], id)).join(',') + ']')
      .join(' ') +
    ' -> ' +
    (boundary(d)
      .map((a, j) => signed(a, d.free[j]))
      .join(',') || 'Int')
  )
}
export function source(d: Diagram) {
  const symbols = new Map<string, string>()
  for (const f of d.factors) {
    const type = f.axes.length ? '[' + f.axes.join(' ') + ']' : 'Int'
    if (symbols.has(f.name) && symbols.get(f.name) !== type)
      throw Error('Conflicting slots for ' + f.name)
    symbols.set(f.name, type)
  }
  let out = 'Result'
  while (symbols.has(out) || Object.hasOwn(d.spaces, out)) out += 'X'
  return [
    ...Object.entries(d.spaces).map(([n, k]) => 'space ' + n + ' = ' + k),
    ...[...symbols].map(([n, t]) => 'symbol ' + n + ' : ' + t),
    out + ' = ' + expression(d),
  ].join('\n')
}
// Accept only the explicit integer, unrestricted symbol fragment. Never discard hypotheses.
function read(text: string) {
  if (
    text.length > 32768 ||
    !text
      .split(/\r?\n/)
      .every((l) =>
        /^\s*(?:(?:space\s+\w+\s*=\s*\d+|symbol\s+[\w,\s]+\s*:\s*[^=\n]+|\w+\s*=\s*[\w\[\],^ \t]+->\s*[\w^, \t]+))?\s*$/.test(
          l,
        ),
      )
  )
    throw Error('Use space and symbol declarations and one indexed product.')
  const p = compile(text),
    out = p.nodes.at(-1),
    wire = out?.wire
  if (!('spaces' in p) || !wire || !out || p.nodes.slice(0, -1).some((n) => n.op !== 'symbol'))
    throw Error('Expected symbols followed by one indexed product.')
  const factors = out.args.map((name, i) => ({
    name,
    axes: axesOf(slotsOf(p.nodes.find((n) => n.name === name)!)),
    ids: wire.inputs[i].map((k) => wire.order[k]),
  }))
  const d: Diagram = {
    spaces: Object.fromEntries(p.spaces.map((s) => [s.name, s.dimension])),
    factors,
    free: wire.order.slice(0, wire.free),
  }
  return { d, wire }
}
export function parseDiagram(text: string) {
  return read(text).d
}
// Export a fresh claim for independent polynomial normalization and Lean generation.
export function diagramLaw(left: string, right: string) {
  const r = compareDiagrams(left, right)
  if (r.status !== 'equivalent') throw Error('A structural match is required to export this law.')
  const a = parseDiagram(left),
    b = parseDiagram(right)
  const lines = source(a).split('\n')
  const name = lines.at(-1)!.split(' ')[0]
  let other = 'Other'
  while (a.factors.some((f) => f.name === other) || Object.hasOwn(a.spaces, other)) other += 'X'
  const law = [...lines, other + ' = ' + expression(b), 'prove ' + name + ' = ' + other].join('\n')
  compile(law)
  return law
}
function shape(f: Factor, d: Diagram) {
  return f.axes.map((a) => d.spaces[a.replace('*', '')])
}
function signature(f: Factor, d: Diagram) {
  return JSON.stringify([f.name, f.axes, shape(f, d)])
}
function compatible(a: Diagram, b: Diagram) {
  if (Object.keys(a.spaces).some((k) => Object.hasOwn(b.spaces, k) && a.spaces[k] !== b.spaces[k]))
    return false
  const types = new Map(a.factors.map((f) => [f.name, signature(f, a)]))
  return (
    b.factors.every((f) => !types.has(f.name) || types.get(f.name) === signature(f, b)) &&
    JSON.stringify([boundary(a), shape({ axes: boundary(a), name: '', ids: [] }, a)]) ===
      JSON.stringify([boundary(b), shape({ axes: boundary(b), name: '', ids: [] }, b)])
  )
}
// A proof is just the occurrence permutation. Recover the wire bijection from ordered ports.
function verify(a: Diagram, b: Diagram, perm: number[]) {
  if (
    !compatible(a, b) ||
    perm.length !== a.factors.length ||
    perm.length !== b.factors.length ||
    new Set(perm).size !== perm.length
  )
    return false
  const links = new Map(a.free.map((id, i) => [id, b.free[i]]))
  for (const [i, f] of a.factors.entries()) {
    const g = b.factors[perm[i]]
    if (!Number.isInteger(perm[i]) || !g || signature(f, a) !== signature(g, b)) return false
    for (const [j, id] of f.ids.entries()) {
      if (links.has(id) && links.get(id) !== g.ids[j]) return false
      links.set(id, g.ids[j])
    }
  }
  return links.size === new Set(links.values()).size
}
export function replayDiagram(left: string, right: string, perm: number[]) {
  return verify(parseDiagram(left), parseDiagram(right), perm)
}
function match(a: Diagram, b: Diagram) {
  let budget = 30000
  const choices = a.factors.map((f) =>
    b.factors.flatMap((g, j) => (signature(f, a) === signature(g, b) ? [j] : [])),
  )
  function visit(perm: number[], links: Map<string, string>): number[] | undefined {
    if (perm.length === a.factors.length) return verify(a, b, perm) ? perm : undefined
    for (const j of choices[perm.length]) {
      if (--budget < 0) return
      if (perm.includes(j)) continue
      const next = new Map(links)
      if (
        !a.factors[perm.length].ids.every((id, k) => {
          const image = b.factors[j].ids[k]
          if (next.has(id)) return next.get(id) === image
          if ([...next.values()].includes(image)) return false
          next.set(id, image)
          return true
        })
      )
        continue
      const found = visit([...perm, j], next)
      if (found) return found
    }
  }
  return visit([], new Map(a.free.map((id, i) => [id, b.free[i]])))
}
function entry(d: Diagram, w: Wire, at: number, values: Map<string, number[]>) {
  let result = 0n
  for (const row of offsets(w, at))
    result += row.reduce((v, k, i) => v * BigInt(values.get(d.factors[i].name)![k]), 1n)
  return String(result)
}
const product = (ns: number[]) => ns.reduce((a, b) => a * b, 1)
export function compareDiagrams(left: string, right: string) {
  const { d: a, wire: x } = read(left),
    { d: b, wire: y } = read(right)
  if (!compatible(a, b)) return { status: 'incompatible' } as const
  const permutation = match(a, b)
  if (permutation) return { status: 'equivalent', permutation } as const
  // A failed match proves nothing. Search for a separating assignment using exact integers.
  let seed = 17
  const draw = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return ((seed >>> 16) % 5) - 2
  }
  const symbols = new Map(
    [...a.factors, ...b.factors].map((f) => [
      f.name,
      product(shape(f, { ...a, spaces: { ...a.spaces, ...b.spaces } })),
    ]),
  )
  const work = [x, y].reduce(
    (s, w) => s + product(w.sizes) * Math.max(1, w.inputs.flat().length),
    0,
  )
  for (let trial = 1; trial <= 12 && trial * work <= 180000; trial++) {
    const values = new Map([...symbols].map(([n, k]) => [n, Array.from({ length: k }, draw)]))
    const sizes = x.sizes.slice(0, x.free)
    for (let i = 0; i < product(sizes); i++) {
      const l = entry(a, x, i, values),
        r = entry(b, y, i, values)
      if (l !== r)
        return {
          status: 'different',
          coordinate: coordinates(sizes, i),
          left: l,
          right: r,
          values: Object.fromEntries(values),
        } as const
    }
  }
  return { status: 'unknown' } as const
}
