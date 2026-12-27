import { cohomology } from './cohomology.ts'
import { exact, plus, times, rationalLiteral } from './language/scalars.ts'
type Matrix = string[][]
type Patch = { name: string; size: number; start: number }
type Cell = { name: string; size: number; start: number; maps: Matrix[] }
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const dot = (row: string[], v: string[]) =>
  String(
    row.reduce<ReturnType<typeof exact>>((s, x, i) => plus(s, times(exact(x), exact(v[i]))), 0n),
  )
const signed = (x: string, i: number) => (i % 2 ? String(times(-1n, exact(x))) : x)
const faces = (s: string) => [...s].map((_, i) => s.slice(0, i) + s.slice(i + 1)).reverse()
function differential(cells: Cell[], lower: Patch[]) {
  return cells.flatMap((c) =>
    range(c.size).map((i) =>
      lower.flatMap((p) => {
        const j = faces(c.name).indexOf(p.name)
        return j < 0
          ? Array<string>(p.size).fill('0')
          : c.maps[j][i].map((x) => signed(x, c.name.length - 1 - j))
      }),
    ),
  )
}
function complex(n: number, d: Matrix, b: Matrix = []) {
  return (
    'domain Rat\ncomplex Descent = ' +
    [n, d.length, b.length].filter(Boolean).join(',') +
    (d.length ? '\nd 0 = ' + d.flat().join(',') : '') +
    (b.length ? '\nd 1 = ' + b.flat().join(',') : '')
  )
}
function invertible(m: Matrix) {
  return (
    m.length === m[0].length &&
    cohomology(complex(m.length, m)).complexes[0].degrees[0].rank === m.length
  )
}
// Cellular sheaves on an ordered nerve of dimension at most two.
export function descent(source: string) {
  if (source.length > 32768) throw Error('Descent source too long.')
  const levels: [Patch[], Cell[], Cell[]] = [[], [], []]
  const [patches, edges, triangles] = levels
  const dims = [0, 0, 0]
  let seed: Patch | undefined,
    value: string[] = []
  for (const [index, raw] of source.split('\n').entries()) {
    const s = raw.split('#')[0].trim()
    if (!s) continue
    const line = index + 1
    const fail = (msg: string): never => {
      throw Error('Line ' + line + ' · ' + msg)
    }
    const vector = (t: string) => t.split(',').map((x) => rationalLiteral(x.trim(), line))
    const m = /^(patch|seam|triple|seed) ([A-Z]{1,3})\s*=\s*(.+)$/.exec(s)
    if (!m || seed) throw Error('Line ' + line + ' · Expected patch, seam, triple or a final seed.')
    const [, kind, name, body] = m
    if (kind === 'seed') {
      seed = patches.find((p) => p.name === name)
      value = vector(body)
      if (!seed || value.length !== seed.size) fail('Supply all coordinates of a declared patch.')
      continue
    }
    const k = ['patch', 'seam', 'triple'].indexOf(kind)
    if (
      name.length !== k + 1 ||
      [...new Set(name)].sort().join('') !== name ||
      levels[k].some((c) => c.name === name)
    )
      fail('Use a new label with ' + (k + 1) + ' distinct letters in alphabetical order.')
    const start = dims[k]
    if (!k) {
      if (!/^\d+$/.test(body) || +body < 1 || start + Number(body) > 12)
        fail('Use positive patch dimensions totaling at most 12.')
      patches.push({ name, size: +body, start })
      dims[0] += Number(body)
      continue
    }
    const parts = body.split('|')
    if (parts.length !== k + 1) fail('Provide one matrix per face, separated by |.')
    const maps = faces(name).map((label, j) => {
      const p = levels[k - 1].find((c) => c.name === label)
      if (!p) return fail('Declare ' + label + ' first.')
      const rows = parts[j].split(';').map(vector)
      if (rows.some((r) => r.length !== p.size)) fail(label + ' requires ' + p.size + ' columns.')
      return rows
    })
    const size = maps[0].length
    if (maps.some((m) => m.length !== size) || start + size > 12)
      fail('Use equal row counts and at most 12 coordinates per degree.')
    if (k === 1) edges.push({ name, size, start, maps })
    else triangles.push({ name, size, start, maps })
    dims[k] += size
  }
  if (!seed || !edges.length) throw Error('Declare at least one seam and one final seed.')
  const d = differential(edges, patches),
    b = differential(triangles, edges)
  for (const t of triangles)
    for (const i of range(t.size))
      for (const p of patches)
        for (const j of range(p.size)) {
          const defect = dot(
            b[t.start + i],
            d.map((row) => row[p.start + j]),
          )
          if (defect !== '0')
            throw Error(
              t.name +
                ' · restrictions disagree from ' +
                p.name +
                ' · d² entry ' +
                (i + 1) +
                ',' +
                (j + 1) +
                ' = ' +
                defect,
            )
        }
  const complexSource = complex(dims[0], d, b)
  const h = cohomology(complexSource).complexes[0].degrees
  const anchor = seed
  const cut = (v: string[]) => v.slice(0, anchor.start).concat(v.slice(anchor.start + anchor.size))
  const put = (v: string[], a: string[]) => [
    ...v.slice(0, anchor.start),
    ...a,
    ...v.slice(anchor.start),
  ]
  // Eliminate the prescribed patch. A cokernel row certifies a failed extension.
  function extend(count: number) {
    const rows = d.slice(0, count)
    const rhs = rows.map((r) =>
      signed(dot(r.slice(anchor.start, anchor.start + anchor.size), value), 1),
    )
    const reduced =
      complex(dims[0] - anchor.size, rows.map(cut)) + '\nprobe Descent 1 = ' + rhs.join(',')
    const answer = cohomology(reduced),
      test = answer.probes[0]
    if (!('primitive' in test)) throw Error('Unexpected extension degree.')
    const freedom = answer.complexes[0].degrees[0].kernel.map((v) =>
      put(v, Array(anchor.size).fill('0')),
    )
    const solution = test.status === 'boundary' ? put(test.primitive, value) : null
    if (solution && rows.some((row) => dot(row, solution) !== '0'))
      throw Error('Invalid extension.')
    return { solution, freedom, detector: test.detector, pairing: test.pairing, reduced }
  }
  const steps = edges.map((e) => {
    const a = extend(e.start + e.size)
    return {
      seam: e.name,
      ...a,
      forced: a.solution
        ? patches
            .filter((p) =>
              a.freedom.every((v) => v.slice(p.start, p.start + p.size).every((x) => x === '0')),
            )
            .map((p) => p.name)
        : [],
    }
  })
  return {
    format: 'tensorscript/descent/1',
    patches,
    edges,
    triangles,
    seed: anchor.name,
    value,
    complexSource,
    localSystem: [...edges, ...triangles].every((c) => c.maps.every(invertible)),
    basis: h[0].kernel,
    betti: h.map((x) => x.betti),
    steps,
  }
}
