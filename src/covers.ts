import { cohomologyLean } from './cohomology-lean.ts'
import { cohomology } from './cohomology.ts'
import { exact, plus, times } from './language/scalars.ts'

type Matrix = string[][]
const unit = (n: number) =>
  Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => String(+(i === j))))
const dot = (a: string[], b: string[]) =>
  String(a.reduce<ReturnType<typeof exact>>((s, x, i) => plus(s, times(exact(x), exact(b[i]))), 0n))
const apply = (m: Matrix, v: string[]) => m.map((row) => dot(row, v))
const sorted = (s: string) => [...s].sort().join('')
const face = (s: string, i: number) => s.slice(0, i) + s.slice(i + 1)
function nerve(name: string, spec: string) {
  const sets = Array.from({ length: 4 }, () => new Set<string>())
  function add(s: string) {
    const set = sets[s.length - 1]
    if (set.has(s)) return
    set.add(s)
    if (set.size > 12) throw Error(name + ' exceeds 12 cells in degree ' + (s.length - 1))
    if (s.length > 1) for (let i = 0; i < s.length; i++) add(face(s, i))
  }
  for (const f of spec.split(/\s+/)) {
    if (!/^[A-Z]{1,4}$/.test(f) || new Set(f).size !== f.length)
      throw Error('Use one to four distinct capital letters per facet.')
    add(sorted(f))
  }
  const cells = sets.filter((s) => s.size).map((s) => [...s].sort())
  const d = cells.slice(1).map((rows, k) =>
    rows.map((s) =>
      cells[k].map((t) => {
        const j = [...s].findIndex((_, i) => face(s, i) === t)
        return String(j < 0 ? 0 : (-1) ** j)
      }),
    ),
  )
  const source = [
    'complex ' + name + ' = ' + cells.map((c) => c.length).join(','),
    ...d.map((m, k) => 'd ' + k + ' = ' + m.flat().join(',')),
  ].join('\n')
  return { cells, d, source }
}
function pullback(simplex: string, parents: Map<string, string>, target: string[]) {
  const word = [...simplex].map((x) => parents.get(x)!).join('')
  const image = sorted(word)
  if (new Set(word).size < word.length) return target.map(() => '0')
  if (!target.includes(image)) throw Error(simplex + ' maps to missing overlap ' + image)
  let sign = 1
  for (let i = 0; i < word.length; i++)
    for (let j = 0; j < i; j++) if (word[j] > word[i]) sign *= -1
  return target.map((t) => (t === image ? String(sign) : '0'))
}
function compare(matrix: Matrix, n: number) {
  const m = matrix.length
  if (!m || !n) return { rank: 0, lost: unit(n), detectors: unit(m) }
  const [a, b] = cohomology(
    'domain Rat\ncomplex Comparison = ' + n + ',' + m + '\nd 0 = ' + matrix.flat().join(','),
  ).complexes[0].degrees
  return { rank: a.rank, lost: a.kernel, detectors: b.dual }
}
// A finite simplicial refinement with constant rational coefficients.
export function covers(source: string) {
  if (source.length > 32768) throw Error('Cover source too long.')
  const lines = source
    .split('\n')
    .map((l) => l.split('#')[0].trim())
    .filter(Boolean)
  function field(key: string) {
    const line = lines.shift()
    if (!line?.startsWith(key + ' = ')) throw Error('Expected ' + key + ' = …')
    return line.slice(key.length + 3).trim()
  }
  const coarse = nerve('Coarse', field('coarse')),
    fine = nerve('Fine', field('fine'))
  const parents = new Map<string, string>()
  for (const pair of field('parents').split(/\s+/)) {
    if (
      !/^[A-Z]:[A-Z]$/.test(pair) ||
      parents.has(pair[0]) ||
      !fine.cells[0].includes(pair[0]) ||
      !coarse.cells[0].includes(pair[2])
    )
      throw Error('Invalid parent ' + pair)
    parents.set(pair[0], pair[2])
  }
  if (parents.size !== fine.cells[0].length) throw Error('Each fine patch needs one parent.')
  const degree = Number(field('degree'))
  if (!Number.isInteger(degree) || degree < 1 || !fine.cells[degree])
    throw Error('Choose a positive degree present in the fine nerve.')
  const values = field('data')
  if (lines.length || !/^[0-9,+/\s-]+$/.test(values))
    throw Error('End with one rational data vector.')
  const fineSource = 'domain Rat\n' + fine.source + '\nprobe Fine ' + degree + ' = ' + values
  const complexSource =
    'domain Rat\n' + coarse.source + '\n' + fineSource.slice('domain Rat\n'.length)
  const { complexes, probes } = cohomology(complexSource)
  const [a, b] = complexes
  const maps = Array.from({ length: Math.max(coarse.cells.length, fine.cells.length) }, (_, k) =>
    (fine.cells[k] ?? []).map((s) => pullback(s, parents, coarse.cells[k] ?? [])),
  )
  const comparison = maps.map((map, k) => {
    const u = a.degrees[k],
      v = b.degrees[k]
    const reps = u?.representatives ?? [],
      dual = v?.dual ?? []
    // Check dF = Fd even when the two nerves have different dimensions.
    for (const e of unit(u?.dimension ?? 0)) {
      const lhs = apply(v?.differential ?? [], apply(map, e))
      const rhs = apply(maps[k + 1] ?? [], apply(u.differential, e))
      if (lhs.join() !== rhs.join()) throw Error('Refinement fails in degree ' + k)
    }
    const induced = dual.map((w) => reps.map((x) => dot(w, apply(map, x))))
    const { rank, lost, detectors } = compare(induced, reps.length)
    return {
      degree: k,
      coarse: reps.length,
      fine: dual.length,
      map,
      induced,
      rank,
      lost,
      detectors,
    }
  })
  const probe = probes[0]
  const defect = probe.defect
    .map((value, i) => ({ cell: fine.cells[degree + 1][i], value }))
    .filter((x) => x.value !== '0')
  const pairings = probe.coordinates
    ? comparison[degree].detectors.map((w) => dot(w, probe.coordinates!))
    : null
  return {
    format: 'tensorscript/covers/1',
    coarse: coarse.cells,
    fine: fine.cells,
    parents: Object.fromEntries(parents),
    comparison,
    degree,
    probe,
    defect,
    pairings,
    fineSource,
    complexSource,
  }
}

// Verify the actual primitive, local defect or annihilating functional by cleared integer pairings.
export function coversLean(source: string) {
  const { complexSource, probe: p, degree: k } = covers(source)
  const h = cohomology(complexSource).complexes[1].degrees
  const out = [cohomologyLean(complexSource), '-- Concrete overlap witness']
  function check(name: string, a: string[], b: string[], target: string) {
    const parts = [...a, ...b, target].map((x) => x.split('/').map(BigInt))
    const D = parts.reduce((s, [, d = 1n]) => s * d, 1n)
    const v = parts.map(([n, d = 1n]) => n * (D / d))
    const sum = a.map((_, i) => '(' + v[i] + ') * (' + v[i + a.length] + ')').join(' + ')
    out.push(
      'theorem ' + name + ' : (' + sum + ' : Int) = (' + v[v.length - 1] * D + ') := by decide',
    )
  }
  h[k].differential.forEach((row, i) => check('defect' + i, row, p.vector, p.defect[i]))
  const d = h[k - 1].differential
  if ('primitive' in p && p.status === 'boundary')
    d.forEach((row, i) => check('primitive' + i, row, p.primitive!, p.vector[i]))
  if ('detector' in p && p.detector) {
    d[0].forEach((_, i) =>
      check(
        'annihilate' + i,
        p.detector!,
        d.map((row) => row[i]),
        '0',
      ),
    )
    check('obstruction', p.detector, p.vector, p.pairing!)
  }
  return out.join('\n') + '\n'
}
