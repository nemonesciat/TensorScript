import { compile, describe, evaluate } from './core.ts'

/** Recompile each dimension from the same source. Never resize user data.
 * A failed equality has values. An invalid specialization has a diagnostic. */
export function* sweep(source: string, space: string, target: string) {
  const p = compile(source)
  const axis = p.format === 'tensorscript/1' ? undefined : p.spaces.find((s) => s.name === space)
  if (!axis) throw Error('Unknown space ' + space)
  if (!p.nodes.some((n) => n.name === target)) throw Error('Unknown object ' + target)
  const rows = source.split(/\r\n?|\n/)
  const original = rows[axis.line - 1]
  for (let dimension = 1; dimension <= 8; dimension++) {
    rows[axis.line - 1] = original.replace(/(=\s*)[1-8]/, (_, prefix) => prefix + dimension)
    const script = rows.join('\n')
    try {
      const program = compile(script)
      const node = program.nodes.find((n) => n.name === target)!
      const result = evaluate(program)
      const entries = result.values[target]
      yield {
        dimension,
        script,
        type: describe(program, node),
        entries: entries.length,
        preview: entries.slice(0, 8),
        checks: result.checks,
      }
    } catch (error) {
      yield { dimension, script, error: (error as Error).message }
    }
  }
}
