import { compile, dimensions, evaluate, slotsOf } from './core.ts'
export function integerInput(source: string, name: string, target?: string) {
  const program = compile(source)
  if ('domain' in program && program.domain !== 'Int') throw Error('Use the integer domain.')
  const a = program.nodes.find((n) => n.name === name)
  if (a?.kind !== 'map') throw Error('Choose a linear map.')
  const [m, n] = dimensions(program, a)
  if (target) {
    const b = program.nodes.find((node) => node.name === target)
    if (b?.kind !== 'vector' || slotsOf(a).upper !== slotsOf(b).upper)
      throw Error('The target must belong to the output space.')
  }
  const { values } = evaluate(program)
  return {
    matrix: Array.from({ length: m }, (_, i) => values[name].slice(i * n, i * n + n)),
    target: target ? values[target] : undefined,
  }
}
