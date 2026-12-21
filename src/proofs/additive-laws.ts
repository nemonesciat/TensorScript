import { fail, slotsOf, type Node, type Space, type Check } from '../language/types.ts'

export type DimensionClaim = { map: string; space: string; line: number }
type Inverse = { left: string; right: string; line: number }
type Word = { sign: number; word: string[] }
type Graph = { nodes: Node[]; spaces: Space[]; checks: Check[] }

// Distribute before cancellation. Multiplication concatenates ordered paths.
// Keep occurrences separate until the last step, including opposite signs.
export function additiveLaw(
  source: string,
  p: Graph,
  premises: Inverse[],
  dimensions: DimensionClaim[],
) {
  const sums = new Map<string, Word[]>()
  let remaining = 32768
  for (const node of p.nodes) {
    const [a, b] = node.args.map((k) => sums.get(k)!)
    const terms: Word[] = []
    function emit(sign: number, word: string[]) {
      if (terms.length >= 512 || word.length > 128 || (remaining -= word.length + 1) < 0)
        fail(node.line, 'Additive expansion limit exceeded.')
      terms.push({ sign, word })
    }
    if (node.op === 'symbol') emit(1, [node.name])
    else if (node.generator) emit(1, [])
    else if (node.op === 'add' || node.op === 'sub') {
      for (const x of a) emit(x.sign, x.word)
      for (const x of b) emit(node.op === 'sub' ? -x.sign : x.sign, x.word)
    } else for (const x of a) for (const y of b) emit(x.sign * y.sign, x.word.concat(y.word))
    sums.set(node.name, terms)
  }
  function reduce({ sign, word }: Word) {
    const normal = word.slice(),
      steps = []
    for (let i = 0; i + 1 < normal.length;) {
      const k = premises.findIndex((h) => h.left === normal[i] && h.right === normal[i + 1])
      if (k < 0) {
        i++
        continue
      }
      steps.push({ position: i + 1, premise: k + 1 })
      normal.splice(i, 2)
      i = Math.max(0, i - 1)
    }
    return { sign, word, steps, normal }
  }
  const claims = p.checks.map(({ left, right, line }) => {
    const terms = [
      ...sums.get(left)!,
      ...(sums.get(right) ?? []).map((t) => ({ ...t, sign: -t.sign })),
    ].map(reduce)
    const coefficients = new Map<string, number>()
    for (const { sign, normal } of terms) {
      const key = normal.join(' ')
      coefficients.set(key, (coefficients.get(key) ?? 0) + sign)
    }
    const residual = [...coefficients]
      .filter(([, c]) => c !== 0)
      .map(([key, coefficient]) => ({ word: key ? key.split(' ') : [], coefficient }))
    return { left, right, line, terms, residual, closed: !residual.length }
  })
  const ranks = dimensions.map((q) => ({
    ...q,
    steps: [
      {
        rule: 'quotKerEquivRange',
        replace: 'rank(' + q.map + ')',
        by: 'dim(' + q.space + '/ker(' + q.map + '))',
      },
      { rule: 'finrank_quotient_add_finrank', result: 'dim(' + q.space + ')' },
    ],
  }))
  return {
    format: 'tensorscript/additive-law/1' as const,
    source,
    premises,
    claims,
    ranks,
    closed: claims.every((c) => c.closed),
  }
}

// Translate the unreduced DAG. Mathlib proves the original statement, without
// trusting the expansion or the collected coefficients computed above.
export function additiveLean(p: Graph, premises: Inverse[], dimensions: DimensionClaim[]) {
  const lines = [
    'import Mathlib.LinearAlgebra.FiniteDimensional.Lemmas',
    'import Mathlib.Tactic.Abel',
    '',
    'namespace TensorScriptAdditive',
    'open Module LinearMap',
    '-- The same simplification rules cover all slot combinations.',
    'set_option linter.unusedSimpArgs false',
  ]
  const spaces = new Map(p.spaces.map((s, i) => [s.name, 'V' + i]))
  const expr = new Map<string, string>()
  const binders = [
    '{K : Type*} [Field K]',
    ...[...spaces.values()].map(
      (v) => '(' + v + ' : Type*) [AddCommGroup ' + v + '] [Module K ' + v + ']',
    ),
  ]
  let size = 0
  for (const [i, n] of p.nodes.entries()) {
    const { upper, lower } = slotsOf(n)
    const out = upper ? spaces.get(upper)! : 'K'
    const ty = lower ? spaces.get(lower) + ' →ₗ[K] ' + out : out
    const [a, b] = n.args.map((k) => expr.get(k)!)
    let value: string
    if (n.op === 'symbol') {
      value = 'f' + i
      binders.push('(' + value + ' : ' + ty + ')')
      lines.push('-- ' + value + ' = ' + n.name)
    } else if (n.generator) value = '(LinearMap.id : ' + ty + ')'
    else if (n.op === 'add' || n.op === 'sub')
      value = '(' + a + (n.op === 'add' ? ' + ' : ' - ') + b + ')'
    else if (n.op === 'compose' || n.op === 'pull') value = '(LinearMap.comp ' + a + ' ' + b + ')'
    else value = '(' + a + ' ' + b + ')'
    if ((size += value.length) > 120000) fail(n.line, 'Split the Lean expansion.')
    expr.set(n.name, value)
  }
  const parameters = binders.join(' ')
  const hypotheses = premises
    .map((h, i) => '(h' + i + ' : ∀ x, ' + expr.get(h.left) + ' (' + expr.get(h.right) + ' x) = x)')
    .join(' ')
  const rules = [
    'LinearMap.comp_apply',
    'LinearMap.id_apply',
    'LinearMap.add_apply',
    'LinearMap.sub_apply',
    'map_add',
    'map_sub',
    'LinearMap.zero_apply',
    ...premises.map((_, i) => 'h' + i),
  ]
  for (const q of p.checks) {
    const n = p.nodes.find((v) => v.name === q.left)!
    lines.push(
      'theorem claim' +
        q.line +
        ' ' +
        parameters +
        ' ' +
        hypotheses +
        ' : ' +
        expr.get(q.left) +
        ' = ' +
        (expr.get(q.right) ?? '0') +
        ' := by',
    )
    if (slotsOf(n).lower) lines.push('  apply LinearMap.ext', '  intro z')
    lines.push('  try simp only [' + rules.join(', ') + ']', '  all_goals abel')
  }
  for (const q of dimensions) {
    const v = spaces.get(q.space),
      a = expr.get(q.map)
    lines.push(
      'theorem dimension' + q.line + ' ' + parameters + ' [FiniteDimensional K ' + v + '] :',
      '    finrank K (LinearMap.range ' +
        a +
        ') + finrank K (LinearMap.ker ' +
        a +
        ') = finrank K ' +
        v +
        ' := by',
      '  rw [← (' + a + ').quotKerEquivRange.finrank_eq]',
      '  exact Submodule.finrank_quotient_add_finrank _',
    )
  }
  return lines.concat('end TensorScriptAdditive', '').join('\n')
}
