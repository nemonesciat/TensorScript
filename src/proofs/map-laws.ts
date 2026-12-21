import { compile, matches, slotsOf, typeName, scalarDomain, literal, type Node } from '../core.ts'
import { fail } from '../language/types.ts'
import { linearCertificate } from './linear-certificate.ts'
import { additiveLaw, additiveLean, type DimensionClaim } from './additive-laws.ts'
import { finiteEvidence } from './finite.ts'

type Premise = { left: string; right: string; line: number }

// Reuse the slot checker with opaque space names. The dummy sizes are discarded
// before reasoning. A dimension claim is checked against the map's source name.
function parse(source: string) {
  if (source.length > 65536) fail(0, 'Map law too large.')
  const premises: Premise[] = [],
    dimensions: DimensionClaim[] = []
  const rows = source.split(/\r\n?|\n/).map((s, i) => {
    const text = s.split('#')[0].trim()
    if (/^space\s+\w+$/.test(text)) return text + ' = 1'
    const rank =
      /^prove\s+rank\(\s*(\w+)\s*\)\s*\+\s*nullity\(\s*(\w+)\s*\)\s*=\s*dim\(\s*(\w+)\s*\)$/.exec(
        text,
      )
    if (rank) {
      if (rank[1] !== rank[2]) fail(i + 1, 'Rank and nullity must refer to the same map.')
      if (dimensions.length >= 20) fail(i + 1, 'Use at most 20 dimension claims.')
      dimensions.push({ map: rank[1], space: rank[3], line: i + 1 })
      return ''
    }
    const h = /^assume\s+leftInverse\(\s*(\w+)\s*,\s*(\w+)\s*\)$/.exec(text)
    if (h) {
      if (premises.length >= 20) fail(i + 1, 'Use at most 20 inverse premises.')
      premises.push({ left: h[1], right: h[2], line: i + 1 })
      return ''
    }
    if (
      text &&
      !/^(domain Rat|symbol\s+[\w ,]+\s*:\s*[\w *()>-]+|prove\s+\w+\s*=\s*\w+|\w+\s*=\s*[\w(), ]+)$/.test(
        text,
      )
    )
      fail(i + 1, 'Use unsized spaces, typed symbols, map operations and prove.')
    return text
  })
  const p = compile(rows.join('\n'))
  if (
    p.format !== 'tensorscript/4' ||
    p.domain !== 'Rat' ||
    (!p.checks.length && !dimensions.length)
  )
    fail(0, 'Use domain Rat and at least one map law.')
  const table = new Map(p.nodes.map((n) => [n.name, n]))
  for (const n of p.nodes) {
    if (n.op === 'symbol' && ['map', 'vector', 'covector'].includes(n.kind) && !n.extension)
      continue
    if (
      n.generator?.kind === 'identity' ||
      ['compose', 'apply', 'pair', 'pull', 'add', 'sub'].includes(n.op)
    )
      continue
    fail(n.line, 'Unsupported map-law operation or symbol.')
  }
  for (const h of premises) {
    const l = table.get(h.left),
      r = table.get(h.right)
    if (
      !l ||
      !r ||
      l.kind !== 'map' ||
      r.kind !== 'map' ||
      l.op !== 'symbol' ||
      r.op !== 'symbol' ||
      l.line >= h.line ||
      r.line >= h.line ||
      h.line >= Math.min(p.checks[0]?.line ?? Infinity, dimensions[0]?.line ?? Infinity) ||
      slotsOf(l).upper !== slotsOf(r).lower ||
      slotsOf(l).lower !== slotsOf(r).upper
    )
      fail(h.line, 'Declare oppositely typed map symbols before leftInverse and before claims.')
  }
  if (p.checks.some((q) => q.action !== 'prove' || (!table.has(q.right) && q.right !== 'zero')))
    fail(0, 'Compare two named paths.')
  for (const q of dimensions) {
    const a = table.get(q.map)
    if (!a || a.kind !== 'map' || a.line >= q.line || slotsOf(a).lower !== q.space)
      fail(q.line, 'Rank-nullity needs an earlier map and its source space.')
  }
  const additive =
    dimensions.length > 0 ||
    p.nodes.some((n) => n.op === 'add' || n.op === 'sub') ||
    p.checks.some((q) => q.right === 'zero')
  return { p, premises, table, rows, dimensions, additive }
}

function pathsOf(nodes: Node[]) {
  const paths = new Map<string, string[]>()
  for (const n of nodes) {
    const word =
      n.op === 'symbol' ? [n.name] : n.generator ? [] : n.args.flatMap((k) => paths.get(k)!)
    if (word.length > 128) fail(n.line, 'Map path exceeds 128 factors.')
    paths.set(n.name, word)
  }
  return paths
}
export function mapLaw(source: string) {
  const { p, premises, dimensions, additive } = parse(source)
  if (additive) return additiveLaw(source, p, premises, dimensions)
  const paths = pathsOf(p.nodes)
  function reduce(name: string) {
    const word = paths.get(name)!,
      normal = word.slice()
    const steps: { position: number; premise: number }[] = []
    for (let j = 0; j + 1 < normal.length;) {
      const k = premises.findIndex((h) => h.left === normal[j] && h.right === normal[j + 1])
      if (k < 0) {
        j++
        continue
      }
      steps.push({ position: j + 1, premise: k + 1 })
      normal.splice(j, 2)
      j = Math.max(0, j - 1)
    }
    return { word, steps, normal }
  }
  const claims = p.checks.map((q) => {
    const left = reduce(q.left),
      right = reduce(q.right)
    return { line: q.line, left, right, closed: matches(left.normal, right.normal) }
  })
  return {
    format: 'tensorscript/map-law/1' as const,
    source,
    premises,
    claims,
    closed: claims.every((c) => c.closed),
  }
}
export function replayMapLaw(source: string, certificate: unknown) {
  const { p, premises, dimensions, additive } = parse(source)
  if (additive) {
    const result = additiveLaw(source, p, premises, dimensions)
    if (!result.closed || !matches(result, certificate))
      throw Error('Invalid additive trace or open law.')
    return result
  }
  const paths = pathsOf(p.nodes)
  type Law = Extract<ReturnType<typeof mapLaw>, { format: 'tensorscript/map-law/1' }>
  const supplied = certificate as Law
  function invalid(): never {
    throw Error('Invalid map-law trace.')
  }
  if (!Array.isArray(supplied?.claims) || supplied.claims.length !== p.checks.length) invalid()
  function replay(name: string, side: Law['claims'][number]['left']) {
    const word = paths.get(name)!,
      normal = word.slice()
    if (!Array.isArray(side?.steps) || side.steps.length > word.length / 2) invalid()
    const steps = side.steps.map((step) => {
      if (!Number.isInteger(step?.position) || !Number.isInteger(step?.premise)) invalid()
      const { position, premise } = step
      const h = premises[premise - 1]
      if (!h || normal[position - 1] !== h.left || normal[position] !== h.right) invalid()
      normal.splice(position - 1, 2)
      return { position, premise }
    })
    return { word, steps, normal }
  }
  const claims = p.checks.map((q, i) => {
    const left = replay(q.left, supplied.claims[i]?.left)
    const right = replay(q.right, supplied.claims[i]?.right)
    if (!matches(left.normal, right.normal)) invalid()
    return { line: q.line, left, right, closed: true }
  })
  const result = {
    format: 'tensorscript/map-law/1' as const,
    source,
    premises,
    claims,
    closed: true,
  }
  if (!matches(result, certificate)) invalid()
  return result
}

export function specializeLaw(source: string, sample: string) {
  const { p, rows, premises, table, dimensions } = parse(source),
    bindings = compile(sample)
  const symbols = p.nodes.filter((n) => n.op === 'symbol')
  if (
    bindings.format !== 'tensorscript/4' ||
    scalarDomain(bindings) !== 'Rat' ||
    bindings.checks.length ||
    bindings.nodes.length !== symbols.length ||
    bindings.spaces.length !== p.spaces.length
  )
    fail(0, 'Supply matching rational spaces and literals.')
  for (const s of p.spaces) {
    const d = bindings.spaces.find((t) => t.name === s.name)
    if (!d) fail(s.line, 'Missing space ' + s.name)
    rows[s.line - 1] = 'space ' + s.name + ' = ' + d.dimension
  }
  for (const s of symbols) rows[s.line - 1] = ''
  for (const s of symbols) {
    const v = bindings.nodes.find((n) => n.name === s.name)
    const tag = typeName(slotsOf(s))
    if (!v || !literal(v.op) || typeName(slotsOf(v)) !== tag)
      fail(s.line, 'Expected a literal for ' + s.name + ' of type ' + tag)
    rows[s.line - 1] += s.name + ' : ' + tag + ' = tensor(' + v.args.join(',') + ')\n'
  }
  const used = new Set(source.match(/\w+/g))
  let count = 0
  function fresh() {
    while (used.has('tsLaw' + count)) count++
    return 'tsLaw' + count++
  }
  for (const h of premises) {
    const a = fresh(),
      b = fresh()
    rows[h.line - 1] =
      a +
      ' = compose(' +
      h.left +
      ',' +
      h.right +
      ')\n' +
      b +
      ' = identity(' +
      slotsOf(table.get(h.right)!).lower +
      ')\nassert ' +
      a +
      ' = ' +
      b
  }
  for (const q of p.checks) {
    const rhs = q.right === 'zero' ? fresh() : q.right
    rows[q.line - 1] =
      (rhs !== q.right ? rhs + ' = sub(' + q.left + ',' + q.left + ')\n' : '') +
      'assert ' +
      q.left +
      ' = ' +
      rhs
  }
  const concrete = rows.join('\n')
  const exact =
    p.checks.length || premises.length
      ? finiteEvidence(concrete)
      : { source: concrete, assertions: [], passed: true }

  if (exact.assertions.slice(0, premises.length).some((a) => !a.passed))
    throw Error('Sample violates a left inverse premise.')
  const symbolic = mapLaw(source)
  if (!dimensions.length) return { symbolic, exact }
  const ranks = dimensions.map((q) => {
    const certificate = linearCertificate(concrete, q.map)
    const { image, kernel } = certificate.report
    const dimension = bindings.spaces.find((s) => s.name === q.space)!.dimension
    return {
      ...q,
      rank: image.length,
      nullity: kernel.length,
      dimension,
      certificate,
      passed: image.length + kernel.length === dimension,
    }
  })
  return {
    symbolic,
    exact: { ...exact, ranks, passed: exact.passed && ranks.every((q) => q.passed) },
  }
}

// Arbitrary functions suffice. No matrix sizes or linearity axioms are needed.
// Each cancellation instantiates exactly the named premise at its inner argument.
export function mapLawLean(source: string, certificate?: unknown) {
  const r = certificate === undefined ? mapLaw(source) : replayMapLaw(source, certificate)
  if (!r.closed) throw Error('Cannot export an open map law.')
  const { p, table, dimensions, premises } = parse(source)
  if (r.format === 'tensorscript/additive-law/1') return additiveLean(p, premises, dimensions)
  const spaces = new Map(p.spaces.map((s, i) => [s.name, 'V' + i]))
  const symbols = p.nodes.filter((n) => n.op === 'symbol')
  const ids = new Map(symbols.map((n, i) => [n.name, 'f' + i]))
  const type = (n: Node) => {
    const { upper, lower } = slotsOf(n)
    return [lower ? spaces.get(lower) : '', upper ? spaces.get(upper) : 'Scalar']
      .filter(Boolean)
      .join(' → ')
  }
  const binders = [
    '(' + [...spaces.values(), 'Scalar'].join(' ') + ' : Type)',
    ...symbols.map((n) => '(' + ids.get(n.name) + ' : ' + type(n) + ')'),
    ...r.premises.map(
      (h, i) => '(h' + i + ' : ∀ x, ' + ids.get(h.left) + ' (' + ids.get(h.right) + ' x) = x)',
    ),
  ].join(' ')
  const lines = [
    'namespace TensorScriptMapLaw',
    ...symbols.map((n) => '-- ' + ids.get(n.name) + ' = ' + n.name),
  ]
  function term(word: string[], seed: string) {
    return word.reduceRight((x, k) => (x ? '(' + ids.get(k) + ' ' + x + ')' : ids.get(k)!), seed)
  }
  for (const [i, c] of r.claims.entries()) {
    const n = table.get(p.checks[i].left)!,
      lower = slotsOf(n).lower
    const x = lower ? 'z' : ''
    lines.push(
      '-- line ' + c.line,
      'theorem claim' +
        i +
        ' ' +
        binders +
        (lower ? ' (z : ' + spaces.get(lower) + ')' : '') +
        ' : ' +
        term(c.left.word, x) +
        ' = ' +
        term(c.right.word, x) +
        ' := by',
    )
    let j = 0
    for (const side of [c.left, c.right]) {
      const path = side.word.slice()
      for (const step of side.steps) {
        const pos = step.position - 1
        lines.push(
          '  have e' + j++ + ' := h' + (step.premise - 1) + ' ' + term(path.slice(pos + 2), x),
        )
        path.splice(pos, 2)
      }
    }
    lines.push(j ? '  grind only' : '  rfl')
  }
  return lines.concat('end TensorScriptMapLaw', '').join('\n')
}
