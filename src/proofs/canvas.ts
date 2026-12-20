// An acyclic derivation over propositional atoms. User rules remain premises.
export type Step = { id: string; kind: string; inputs: string[]; output: string; note: string }
export type Link = { from: string; to: string; slot: number }
export type Canvas = { steps: Step[]; links: Link[] }
const id = /^[A-Za-z][A-Za-z0-9_]{0,31}$/

// Canonical parentheses make comparison independent of whitespace and redundant grouping.
function formula(text: string) {
  const tokens = text.match(/->|[A-Za-z]\w*|[^\s]/g) ?? []
  if (tokens.length > 63) throw Error('Limit each proposition to 63 tokens.')
  let i = 0
  function atom(): string {
    const token = tokens[i++]
    if (token === '(') {
      const value = arrow()
      if (tokens[i++] !== ')') throw Error('Missing closing parenthesis.')
      return value
    }
    if (!token || !id.test(token)) throw Error('Expected a proposition name.')
    return token
  }
  function arrow(): string {
    let a = atom()
    while (tokens[i] === '&') {
      i++
      a = '(' + a + ' & ' + atom() + ')'
    }
    if (tokens[i] === '->') {
      i++
      return '(' + a + ' -> ' + arrow() + ')'
    }
    return a
  }
  const out = arrow()
  if (i !== tokens.length) throw Error('Use proposition names, &, -> and parentheses.')
  return out
}

function declaration(line: string): Step {
  const [body, ...notes] = line.split('|')
  const match = /^(given|rule|pair|first|second|apply|goal)\s+(\w+)\s*:\s*(.*)$/.exec(body.trim())
  if (!match || !id.test(match[2])) throw Error('Expected kind name : proposition.')
  const [, kind, name, raw] = match,
    note = notes.join('|').trim()
  if (note.length > 220) throw Error('Shorten the description to 220 characters.')
  let inputs: string[] = [],
    output: string
  if (kind === 'given' || kind === 'goal') {
    output = formula(raw)
    if (kind === 'goal') inputs = [output]
  } else if (kind === 'rule') {
    const parts = raw.split('=>')
    if (parts.length !== 2) throw Error('A rule takes hypotheses => conclusion.')
    inputs = parts[0].split(',').map(formula)
    if (inputs.length > 6) throw Error('Use up to six hypotheses.')
    output = formula(parts[1])
  } else {
    const values = raw.split(',').map(formula)
    if (values.length !== 2) throw Error('Give two propositions separated by a comma.')
    const [a, b] = values,
      both = formula('(' + a + ') & (' + b + ')')
    if (kind === 'pair') {
      inputs = values
      output = both
    } else if (kind === 'apply') {
      inputs = [formula('(' + a + ') -> (' + b + ')'), a]
      output = b
    } else {
      inputs = [both]
      output = kind === 'first' ? a : b
    }
  }
  return { id: name, kind, inputs, output, note }
}
export function readCanvas(source: string): Canvas {
  if (typeof source !== 'string' || source.length > 32768)
    throw Error('Limit the proof to 32768 characters.')
  const steps: Step[] = [],
    links: Link[] = []
  for (const [i, row] of source.split(/\r?\n/).entries()) {
    const line = row.trim()
    if (!line || line.startsWith('#')) continue
    const edge = /^link\s+(\w+)\s*->\s*(\w+)\.(\d+)$/.exec(line)
    if (edge) {
      links.push({ from: edge[1], to: edge[2], slot: Number(edge[3]) })
      continue
    }
    try {
      const step = declaration(line)
      if (steps.some((s) => s.id === step.id)) throw Error('Duplicate name ' + step.id)
      if (steps.length >= 64) throw Error('Use at most 64 nodes.')
      steps.push(step)
    } catch (e) {
      throw Error('Line ' + (i + 1) + ' · ' + (e as Error).message)
    }
  }
  if (steps.filter((s) => s.kind === 'goal').length !== 1) throw Error('Declare one goal.')
  const graph = { steps, links }
  traceCanvas(graph)
  return graph
}
export function printCanvas(g: Canvas) {
  return (
    [
      ...g.steps.map((s) => {
        const args =
          s.kind === 'rule'
            ? s.inputs.join(', ') + ' => ' + s.output
            : s.kind === 'pair'
              ? s.inputs.join(', ')
              : s.kind === 'apply'
                ? s.inputs[1] + ', ' + s.output
                : s.kind === 'first' || s.kind === 'second'
                  ? splitPair(s.inputs[0]).join(', ')
                  : s.output
        return s.kind + ' ' + s.id + ' : ' + args + (s.note ? ' | ' + s.note : '')
      }),
      ...g.links.map((l) => 'link ' + l.from + ' -> ' + l.to + '.' + l.slot),
    ].join('\n') + '\n'
  )
}
function splitPair(s: string) {
  let depth = 0
  for (let i = 1; i < s.length - 1; i++) {
    if (s[i] === '(') depth++
    if (s[i] === ')') depth--
    if (!depth && s[i] === '&') return [s.slice(1, i).trim(), s.slice(i + 1, -1).trim()]
  }
  throw Error('Invalid conjunction.')
}
export function traceCanvas(g: Canvas, focus = g.steps.find((s) => s.kind === 'goal')!.id) {
  const nodes = new Map(g.steps.map((s) => [s.id, s])),
    wires = new Map<string, string>()
  for (const l of g.links) {
    const a = nodes.get(l.from),
      b = nodes.get(l.to),
      port = l.to + '.' + l.slot
    if (!a || !b || !b.inputs[l.slot - 1] || a.kind === 'goal')
      throw Error('Invalid endpoints for ' + l.from + ' → ' + port)
    if (wires.has(port)) throw Error('Duplicate link into ' + port)
    if (a.output !== b.inputs[l.slot - 1])
      throw Error(port + ' needs ' + b.inputs[l.slot - 1] + ', received ' + a.output + '.')
    wires.set(port, l.from)
  }
  const order: string[] = [],
    active = new Set<string>(),
    open: string[] = [],
    premises: string[] = []
  function visit(name: string) {
    if (active.has(name)) throw Error('Circular dependency through ' + name + '.')
    if (order.includes(name)) return
    const s = nodes.get(name)
    if (!s) throw Error('Unknown node ' + name)
    active.add(name)
    for (const [j, input] of s.inputs.entries()) {
      const key = name + '.' + (j + 1),
        from = wires.get(key)
      if (from) visit(from)
      else open.push(key + ' needs ' + input)
    }
    if (s.kind === 'given' || s.kind === 'rule') premises.push(name)
    active.delete(name)
    order.push(name)
  }
  visit(focus)
  const result = {
    focus,
    order: order.slice(),
    open: open.slice(),
    premises: premises.slice(),
    status: open.length ? 'open' : 'conditional',
  }
  for (const s of g.steps) visit(s.id)
  return result
}
export function connectCanvas(g: Canvas, to: string, slot: number, from?: string) {
  const links = g.links.filter((l) => l.to !== to || l.slot !== slot)
  if (from !== undefined) links.push({ from, to, slot })
  const next = { steps: g.steps, links }
  traceCanvas(next)
  return next
}
export function canvasLean(source: string) {
  const g = readCanvas(source),
    trace = traceCanvas(g)
  if (trace.open.length) throw Error(trace.open.join('\n'))
  const steps = trace.order.map((id) => g.steps.find((s) => s.id === id)!)
  const atoms = new Set<string>()
  const prop = (s: string) =>
    s
      .replace(/[A-Za-z]\w*/g, (x) => {
        atoms.add(x)
        return 'p_' + x
      })
      .replaceAll('&', '∧')
      .replaceAll('->', '→')
  const args: string[] = [],
    lines: string[] = []
  for (const s of steps) {
    const type = prop(s.output)
    const parent = (i: number) =>
      'h_' + g.links.find((l) => l.to === s.id && l.slot === i + 1)!.from
    if (s.kind === 'given') {
      args.push('(h_' + s.id + ' : ' + type + ')')
      continue
    }
    if (s.kind === 'goal') {
      lines.push('  exact ' + parent(0))
      continue
    }
    let value: string
    if (s.kind === 'rule') {
      args.push('(rule_' + s.id + ' : ' + s.inputs.map(prop).join(' → ') + ' → ' + type + ')')
      value = 'rule_' + s.id + ' ' + s.inputs.map((_, i) => parent(i)).join(' ')
    } else if (s.kind === 'pair') value = 'And.intro ' + parent(0) + ' ' + parent(1)
    else if (s.kind === 'apply') value = parent(0) + ' ' + parent(1)
    else value = parent(0) + (s.kind === 'first' ? '.left' : '.right')
    lines.push('  have h_' + s.id + ' : ' + type + ' := ' + value)
  }
  return (
    '-- TensorScript · all user declarations are hypotheses.\ntheorem canvas (' +
    [...atoms].map((x) => 'p_' + x).join(' ') +
    ' : Prop)\n  ' +
    args.join('\n  ') +
    ' : ' +
    prop(steps.at(-1)!.output) +
    ' := by\n' +
    lines.join('\n') +
    '\n'
  )
}
