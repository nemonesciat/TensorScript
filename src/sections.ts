import { cohomology } from './cohomology.ts'
import { exact, plus, rationalLiteral, times } from './language/scalars.ts'

export type SectionSpace = { name: string; dimension: number }
export type Seam = {
  name: string
  a: string
  b: string
  left: string[][]
  right: string[][]
  active: boolean
}
export type SectionSystem = {
  mode: 'glue' | 'tensor'
  name: string
  spaces: SectionSpace[]
  seams: Seam[]
  probe?: string[]
}
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const matrixText = (m: string[][]) => m.map((r) => r.join(',')).join('; ')
export function sectionSource(g: SectionSystem) {
  return [
    g.mode + ' ' + g.name,
    ...g.spaces.map((s) => 'space ' + s.name + ' = ' + s.dimension),
    ...g.seams.map(
      (e) =>
        (e.active ? 'seam ' : 'off ') +
        e.name +
        ' ' +
        e.a +
        ' ' +
        e.b +
        ' = ' +
        matrixText(e.left) +
        ' | ' +
        matrixText(e.right),
    ),
    ...(g.probe ? ['probe = ' + g.probe.join(',')] : []),
  ].join('\n')
}
export function readSections(source: string): SectionSystem {
  if (source.length > 32768) throw Error('Use at most 32768 characters.')
  const lines = source
    .split('\n')
    .map((s, i) => ({ s: s.split('#')[0].trim(), line: i + 1 }))
    .filter((x) => x.s)
  const header = /^(glue|tensor)\s+([A-Za-z]\w{0,31})$/.exec(lines.shift()?.s ?? '')
  if (!header) throw Error('Begin with glue Name or tensor Name.')
  const g: SectionSystem = {
    mode: header[1] === 'glue' ? 'glue' : 'tensor',
    name: header[2],
    spaces: [],
    seams: [],
  }
  const names = new Set<string>()
  let n = g.mode === 'glue' ? 0 : 1
  for (const { s, line } of lines) {
    function fail(reason: string): never {
      throw Error('Line ' + line + ' · ' + reason)
    }
    const vector = (v: string) => v.split(',').map((x) => rationalLiteral(x.trim(), line))
    if (g.probe) fail('The single optional probe goes last.')
    if (/^probe\s*=/.test(s)) {
      g.probe = vector(s.slice(s.indexOf('=') + 1))
      if (g.probe.length !== n) fail('Probe needs ' + n + ' coordinates.')
      continue
    }
    const m = /^(space|seam|off)\s+([A-Za-z]\w{0,15})(?:\s+(\w+)\s+(\w+))?\s*=\s*(.+)$/.exec(s)
    if (!m) throw Error('Line ' + line + ' · Expected space, seam, off or probe.')
    const [, op, name, a, b, body] = m
    if (names.has(name)) fail('Duplicate name ' + name)
    names.add(name)
    if (op === 'space') {
      if (a || g.seams.length || !/^\d+$/.test(body) || +body < 1 || g.spaces.length >= 12)
        fail('Declare up to twelve positive dimensions before seams.')
      n = g.mode === 'glue' ? n + Number(body) : n * Number(body)
      if (n > 12) fail('Joint dimension exceeds 12.')
      g.spaces.push({ name, dimension: Number(body) })
      continue
    }
    if (!a || a === b || g.seams.length >= 12)
      fail('Use distinct endpoints and at most twelve seams.')
    const parts = body.split('|')
    if (parts.length !== 2) fail('Separate the two restriction matrices with |.')
    const [left, right] = parts.map((text, i) => {
      const space = g.spaces.find((x) => x.name === (i ? b : a))
      if (!space) return fail('Unknown endpoint ' + (i ? b : a))
      const rows = text.split(';').map(vector)
      if (rows.length > 12 || rows.some((r) => r.length !== space.dimension))
        fail(space.name + ' needs ' + space.dimension + ' columns per row.')
      return rows
    })
    if (g.mode === 'glue' && left.length !== right.length)
      fail('Both restrictions need the same target dimension.')
    g.seams.push({ name, a, b, left, right, active: op === 'seam' })
  }
  if (!g.spaces.length) throw Error('Declare at least one space.')
  return g
}
function restriction(g: SectionSystem, e: Seam) {
  if (g.mode === 'glue')
    return e.left.map((r, i) =>
      g.spaces.flatMap((s) =>
        s.name === e.a
          ? r
          : s.name === e.b
            ? e.right[i].map((x) => String(times(-1n, exact(x))))
            : range(s.dimension).map(() => '0'),
      ),
    )
  // Kronecker product in declaration order, with identities on spectator factors.
  let product = [['1']]
  for (const s of g.spaces) {
    const m =
      s.name === e.a
        ? e.left
        : s.name === e.b
          ? e.right
          : range(s.dimension).map((i) => range(s.dimension).map((j) => (i === j ? '1' : '0')))
    if (m.length * product.length > 12) throw Error(e.name + ' exceeds twelve output rows.')
    product = product.flatMap((r) =>
      m.map((t) => r.flatMap((x) => t.map((y) => String(times(exact(x), exact(y)))))),
    )
  }
  return product
}
const dot = (r: string[], v: string[]) =>
  String(r.reduce<ReturnType<typeof exact>>((s, x, i) => plus(s, times(exact(x), exact(v[i]))), 0n))
export function sections(source: string) {
  const system = readSections(source)
  const { spaces, seams, mode, name, probe } = system
  const dimension = spaces.reduce(
    (n, s) => (mode === 'glue' ? n + s.dimension : n * s.dimension),
    mode === 'glue' ? 0 : 1,
  )
  const coordinates = spaces.reduce<string[]>((labels, s) => {
    const axis = range(s.dimension).map((i) => s.name + '[' + (i + 1) + ']')
    return mode === 'glue'
      ? [...labels, ...axis]
      : labels.flatMap((x) => axis.map((y) => (x ? x + ' ⊗ ' + y : y)))
  }, [])
  function complex(rows: string[][]) {
    if (rows.length > 12)
      throw Error('At most twelve active test rows. Disable a seam or reduce its target.')
    return (
      'domain Rat\ncomplex ' +
      name +
      ' = ' +
      dimension +
      (rows.length ? ',' + rows.length + '\nd 0 = ' + rows.flat().join(',') : '')
    )
  }
  const rows: string[][] = []
  let prior = cohomology(complex([])).complexes[0].degrees[0]
  const tests = seams.map((e) => {
    const block = restriction(system, e),
      start = rows.length
    if (e.active) rows.push(...block)
    const next = e.active ? cohomology(complex(rows)).complexes[0].degrees[0] : prior
    const remaining = next.betti,
      lost = prior.betti - remaining
    const excluded = lost
      ? prior.kernel.find((v) => block.some((r) => dot(r, v) !== '0'))
      : undefined
    const inclusion = next.kernel.map((v) => prior.dual.map((r) => dot(r, v)))
    prior = next
    return {
      excluded,
      inclusion,
      name: e.name,
      active: e.active,
      start: e.active ? start : null,
      block,
      remaining,
      lost,
      residual: probe ? block.map((r) => dot(r, probe)) : null,
    }
  })
  const complexSource = complex(rows) + (probe ? '\nprobe ' + name + ' 0 = ' + probe.join(',') : '')
  const [h0, h1] = cohomology(complexSource).complexes[0].degrees
  const basis = h0.kernel
  const dependencies = h1?.dual ?? []
  for (const v of basis)
    if (rows.some((r) => dot(r, v) !== '0')) throw Error('Invalid section witness.')
  for (const w of dependencies)
    if (
      range(dimension).some(
        (i) =>
          dot(
            rows.map((r) => r[i]),
            w,
          ) !== '0',
      )
    )
      throw Error('Invalid dependence witness.')
  const failed = tests
    .filter((t) => t.active && t.residual?.some((x) => x !== '0'))
    .map((t) => t.name)
  return {
    format: 'tensorscript/sections/1',
    system,
    dimension,
    coordinates,
    rows,
    tests,
    rank: h0.rank,
    survivors: h0.betti,
    basis,
    dependencies,
    coefficients: probe && !failed.length ? h0.dual.map((r) => dot(r, probe)) : null,
    compatible: probe ? !failed.length : null,
    failed,
    complexSource,
  }
}
