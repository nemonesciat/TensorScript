import { compile, evaluate, literal, slotsOf, typeName } from './core.ts'

// Replay at the source boundary. A tick is one acyclic program evaluation.
// Every replacement is calculated before any next-state input is read.
export function advance(source: string, links: Record<string, string>) {
  const p = compile(source)
  const entries = Object.entries(links)
  if (!entries.length) throw Error('Choose a state input and its update.')
  const lines = source.split(/\r?\n/)
  const { values, checks } = evaluate(p)
  if (checks.includes(false)) throw Error('A check failed before the update.')
  for (const [input, output] of entries) {
    const a = p.nodes.find((n) => n.name === input),
      b = p.nodes.find((n) => n.name === output)
    if (!a || !b || !literal(a.op) || a.generator || a.stack?.length || a.origin)
      throw Error('Expected a top-level literal and a named output.')
    if (
      a.kind !== b.kind ||
      typeName(slotsOf(a)) !== typeName(slotsOf(b)) ||
      values[input].length !== values[output].length
    )
      throw Error('State types must agree for ' + input + ' and ' + output)
    const line = lines[a.line - 1]
    const pattern = new RegExp(
      '^(\\s*' + input + '\\s*(?::[^=]+)?=\\s*' + a.op + '\\s*\\()[^()]*(\\)\\s*(?:#.*)?)$',
    )
    if (!pattern.test(line)) throw Error('Write ' + input + ' as a single literal assignment.')
    lines[a.line - 1] = line.replace(
      pattern,
      (_, left, right) => left + values[output].join(',') + right,
    )
  }
  const next = lines.join('\n')
  compile(next)
  return next
}

export function replay(source: string, links: Record<string, string>, ticks: number) {
  if (!Number.isInteger(ticks) || ticks < 0 || ticks > 32) throw Error('Choose 0 to 32 updates.')
  const frames = [source]
  for (let i = 0; i < ticks; i++) frames.push(advance(frames[i], links))
  return frames
}
