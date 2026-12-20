import { abstractReason } from './abstract.ts'

// Conditional certificate for the integer linear implication. Each variable
// denotes one indexed product after dummy normalization, before slot rules.
export function abstractLean(source: string) {
  const r = abstractReason(source)
  if (!r.closed) throw Error('Cannot export an open residual.')
  const ids = new Map<string, string>()
  function sum(terms: typeof r.residual) {
    return (
      terms
        .map(({ term, coefficient }) => {
          if (!ids.has(term)) ids.set(term, 'x' + ids.size)
          return '(' + coefficient + ') * ' + ids.get(term)
        })
        .join(' + ') || '0'
    )
  }
  const goal = r.contributions.map((c) => '(' + sum(c.input) + ')').join(' +\n    ')
  const assumptions = r.relations
    .filter((_, i) => r.usedRelations.includes(i))
    .map(
      (a, i) => '    -- expanded line ' + a.line + '\n    (h' + i + ' : ' + sum(a.terms) + ' = 0)',
    )
  return [
    'import Std',
    '-- Conditional integer cancellation only. Geometry and expansion are external.',
    ...[...ids].map(([term, id]) => '-- ' + id + ' = ' + term),
    'set_option maxHeartbeats 4000000 in',
    'theorem tensorCancellation',
    ...(ids.size ? ['    (' + [...ids.values()].join(' ') + ' : Int)'] : []),
    ...assumptions,
    '    : ' + goal + ' = (0 : Int) := by',
    '  omega',
    '',
  ].join('\n')
}
