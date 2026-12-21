import {
  scalarDomain,
  axesOf,
  compile,
  coordinates,
  evaluate,
  matches,
  sizesOf,
  slotsOf,
} from '../core.ts'

/** A finite assertion ranges over the ordered output slots of one concrete program. */
export function finiteEvidence(text: string) {
  const source = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  const program = compile(source)
  if (program.nodes.some((n) => n.op === 'symbol') || !program.checks.length)
    throw Error('Finite evidence requires concrete exact tensors and at least one assertion.')
  const { values, checks } = evaluate(program)
  const assertions = program.checks.map(({ left, right, line, quantifier = 'forall' }, i) => {
    const node = program.nodes.find((n) => n.name === left)!
    const shape = sizesOf(program, node)
    const slots = axesOf(slotsOf(node)).map((axis, k) => ({
      space: axis.replace(/\*$/, ''),
      variance: axis.endsWith('*') ? 'lower' : 'upper',
      dimension: shape[k],
      index: node.wire?.order[k] ?? null,
    }))
    const a = values[left],
      b = values[right]
    const offset = a.findIndex((x, k) => (x === b[k]) === (quantifier === 'exists'))
    const passed = quantifier === 'exists' ? offset >= 0 : offset < 0
    if (passed !== checks[i]) throw Error('Assertion disagrees with evaluation at line ' + line)
    return {
      line,
      left,
      right,
      quantifier,
      slots,
      passed,
      components: a.length,
      examined: offset < 0 ? a.length : offset + 1,
      conclusion:
        offset < 0 ? (passed ? 'all-equal' : 'none-equal') : passed ? 'witness' : 'counterexample',
      decisive:
        offset < 0
          ? null
          : {
              coordinates: coordinates(shape, offset).map((n) => n + 1),
              left: a[offset],
              right: b[offset],
            },
    }
  })
  return {
    format: 'tensorscript/finite-evidence/1',
    source,
    domain: scalarDomain(program) === 'Rat' ? 'rational' : 'integer',
    ...(program.nodes.some((n) => n.nonzeroLine)
      ? {
          assumptions: program.nodes
            .filter((n) => n.nonzeroLine)
            .map((n) => ({
              kind: 'nonzero',
              name: n.name,
              line: n.nonzeroLine,
              value: values[n.name][0],
            })),
        }
      : {}),
    coordinateBase: 1,
    assertions,
    passed: checks.every(Boolean),
  }
}

/** Recompute from the caller's own source. A faithful report can record a failed claim. */
export function replayFiniteEvidence(source: string, report: unknown) {
  const fresh = finiteEvidence(source)
  if (!matches(fresh, report)) throw Error('Finite evidence disagrees with the supplied source.')
  return fresh
}
