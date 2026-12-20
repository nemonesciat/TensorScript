/** Implication for a finite set of weak inequalities between a partial order. */
type Measure = { name: string; unit: string; meaning: string }
type Bound = { left: string; right: string; equal: boolean }
type Premise = Bound & { name: string; source: string }
type Edge = { from: string; to: string; index: number; reverse: boolean }
export type ProofMap = { measures: Measure[]; premises: Premise[]; goal: Bound }

export function parseMap(source: string): ProofMap {
  if (typeof source !== 'string' || source.length > 32768)
    throw Error('Use at most 32768 characters.')
  const measures: Measure[] = [],
    premises: Premise[] = []
  let goal: Bound | undefined
  const names = new Set<string>()
  const units = new Map<string, string>()
  for (const [i, row] of source.split(/\r\n?|\n/).entries()) {
    const text = row.trim()
    if (!text || text.startsWith('#')) continue
    function fail(message: string): never {
      throw Error('Line ' + (i + 1) + ' · ' + message)
    }
    if (goal) fail('The goal must be last.')
    function fresh(name: string) {
      if (!/^[A-Za-z]\w{0,31}$/.test(name) || names.has(name))
        fail('Invalid or repeated name ' + name)
      names.add(name)
    }
    const measure = /^measure\s+(\w+)\s*:\s*([A-Za-z]\w{0,31})\s*\|\s*(.+)$/.exec(text)
    if (measure) {
      const [, name, unit, meaning] = measure
      fresh(name)
      if (measures.length >= 24) fail('Use at most 24 measures.')
      measures.push({ name, unit, meaning })
      units.set(name, unit)
      continue
    }
    const given = /^given\s+(\w+)\s*:\s*(\w+)\s*(<=|=)\s*(\w+)\s*\|\s*(.+)$/.exec(text)
    const target = /^goal\s+(\w+)\s*(<=|=)\s*(\w+)$/.exec(text)
    if (!given && !target)
      fail('Use measure, given or goal. Include a description after | for each input.')
    const [left, op, right] = given ? given.slice(2, 5) : target!.slice(1)
    if (!units.has(left) || !units.has(right)) fail('Declare both measures first.')
    if (units.get(left) !== units.get(right)) fail('Cannot compare different units.')
    const bound = { left, right, equal: op === '=' }
    if (given) {
      fresh(given[1])
      if (premises.length >= 64) fail('Use at most 64 premises.')
      premises.push({ ...bound, name: given[1], source: given[5] })
    } else goal = bound
  }
  if (!goal) throw Error('Finish with a goal.')
  return { measures, premises, goal }
}

export function analyze(source: string, disabled: string[] = []) {
  const p = parseMap(source)
  for (const name of disabled)
    if (!p.premises.some((h) => h.name === name)) throw Error('Unknown premise ' + name)
  const edges: Edge[] = []
  p.premises.forEach(({ left, right, name, equal }, index) => {
    if (disabled.includes(name)) return
    edges.push({ from: left, to: right, index, reverse: false })
    if (equal) edges.push({ from: right, to: left, index, reverse: true })
  })
  function route(from: string, to: string) {
    const paths = new Map<string, Edge[]>([[from, []]])
    for (const [v, path] of paths) {
      for (const edge of edges)
        if (edge.from === v && !paths.has(edge.to)) paths.set(edge.to, [...path, edge])
    }
    // The upward closure of from is a monotone 0/1 assignment. If to is
    // outside it, every enabled premise holds while from ≤ to fails.
    const path = paths.get(to)
    const witness = path
      ? null
      : Object.fromEntries(p.measures.map((m) => [m.name, Number(paths.has(m.name))]))
    return { from, to, path: path ?? null, witness }
  }
  const { left, right, equal } = p.goal
  const routes = [route(left, right)]
  if (equal) routes.push(route(right, left))
  const used = [...new Set(routes.flatMap((r) => r.path?.map((e) => e.index) ?? []))]
  return { ...p, routes, used, entailed: routes.every((r) => r.path !== null) }
}

// Generate syntax only from fresh internal identifiers. Free text never enters Lean.
export function conditionalLean(source: string, disabled: string[] = []) {
  const p = analyze(source, disabled)
  if (!p.entailed) throw Error('Missing implication. Inspect the counterexample.')
  const v = (name: string) => 'v' + p.measures.findIndex((m) => m.name === name)
  const relation = (b: Bound) => v(b.left) + (b.equal ? ' = ' : ' ≤ ') + v(b.right)
  const binders = p.used.map((i) => '(h' + i + ' : ' + relation(p.premises[i]) + ')')
  const terms = p.routes.map((r) => {
    let proof = 'reflBound ' + v(r.from)
    for (const e of r.path!) {
      let term = 'h' + e.index
      if (p.premises[e.index].equal)
        term = e.reverse ? 'eqBound (Eq.symm ' + term + ')' : 'eqBound ' + term
      proof = 'transBound (' + proof + ') (' + term + ')'
    }
    return proof
  })
  const term = p.goal.equal ? 'antiBound (' + terms[0] + ') (' + terms[1] + ')' : terms[0]
  return [
    '-- Abstract conditional implication over a partial order.',
    ...p.measures.map((m) => '-- ' + v(m.name) + ' = ' + m.name + ' (' + m.unit + ')'),
    ...p.used.map((i) => '-- h' + i + ' assumes ' + p.premises[i].name),
    'theorem tensorScriptBounds {α : Type} [LE α]',
    '    (reflBound : ∀ x : α, x ≤ x)',
    '    (transBound : ∀ {x y z : α}, x ≤ y → y ≤ z → x ≤ z)',
    '    (antiBound : ∀ {x y : α}, x ≤ y → y ≤ x → x = y)',
    '    (' + p.measures.map((m) => v(m.name)).join(' ') + ' : α) ' + binders.join(' ') + ' :',
    '    ' + relation(p.goal) + ' := by',
    '  have eqBound : ∀ {x y : α}, x = y → x ≤ y := by',
    '    intro x y h',
    '    cases h',
    '    exact reflBound x',
    '  exact ' + term,
    '',
  ].join('\n')
}
