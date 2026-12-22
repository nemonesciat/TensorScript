import { abstractReason } from '../abstract.ts'
import { parseAbstract, type Factor } from '../language/abstract.ts'

// This exporter deliberately accepts a smaller grammar than abstract-lean.
export function bianchiProof(source: string) {
  const text = source.replaceAll('\r\n', '\n').trim()
  const lines = text.split('\n')
  if (
    lines.length !== 7 ||
    lines.slice(0, 3).join('\n') !== 'abstract V\nconnection A : V over V\nassume torsionFree(A)'
  )
    throw Error('Expected exactly one tangent connection with assume torsionFree(A).')
  const rows = lines.slice(3, 6).map((line) => {
    const m =
      /^([A-Za-z]\w*) = curvature\(A,\^([A-Za-z]\w*),_([A-Za-z]\w*),_([A-Za-z]\w*),_([A-Za-z]\w*)\)$/.exec(
        line,
      )
    if (!m) throw Error('Use canonical curvature syntax as in connection-1.tsr.')
    return m.slice(1)
  })
  const [, a, b, c, d] = rows[0],
    names = rows.map((r) => r[0])
  if (
    new Set([a, b, c, d]).size !== 4 ||
    [a, b, c, d].includes('m0') ||
    new Set(names).size !== 3 ||
    rows[1].slice(1).join() !== [a, c, d, b].join() ||
    rows[2].slice(1).join() !== [a, d, b, c].join() ||
    lines[6] !== 'prove ' + names.join(' + ') + ' = zero'
  )
    throw Error('Expected distinct free indices and the ordered cyclic sum.')
  const g = parseAbstract(text)
  if (
    g.goal.length !== 3 ||
    g.goal.some((v, i) => v.name !== names[i] || v.weight !== 1) ||
    g.nodes.length !== 3
  )
    throw Error('Unexpected elaborated goal.')
  const terms = g.nodes.flatMap((node, i) => {
    if (node.name !== names[i] || node.terms.length !== 4)
      throw Error('Unexpected curvature expansion.')
    return node.terms.map(({ sign, factors }, j) => {
      const [f, t] = factors
      const product = factors.length === 2
      const valid = (u: Factor, variance: string) =>
        u.indices.length === variance.length &&
        u.indices.every((s, k) => s[0] === variance[k] && [a, b, c, d, 'm0'].includes(s.slice(1)))
      if (
        product !== j >= 2 ||
        sign !== (j % 2 ? -1 : 1) ||
        (product
          ? f.name !== 'A' ||
            t.name !== 'A' ||
            !valid(f, '^__') ||
            !valid(t, '^__') ||
            f.indices[1] !== '_m0' ||
            t.indices[0] !== '^m0'
          : factors.length !== 1 || f.name !== 'dA' || !valid(f, '^___'))
      )
        throw Error('Unexpected indexed term.')
      const slots = product ? [f.indices[0], t.indices[1], t.indices[2], f.indices[2]] : f.indices
      const [u, v, w, z] = slots.map((s) => s.slice(1))
      const [, p, q, r, s] = rows[i]
      if ([u, v, w, z].join() !== [p, q, sign === 1 ? s : r, sign === 1 ? r : s].join())
        throw Error('Curvature slot mismatch.')
      return {
        id: node.name + '.' + (j + 1),
        line: i + 4,
        sign,
        factors,
        lemma: product ? 'productSym' : 'partialSym',
        slots: [u, v, w, z],
      }
    })
  })
  const pairs = terms
    .filter((t) => t.sign === 1)
    .map((t) => {
      const [u, v, w, z] = t.slots
      const partner = terms.find(
        (n) => n.sign === -1 && n.lemma === t.lemma && n.slots.join() === [u, w, v, z].join(),
      )
      if (!partner) throw Error('Missing symmetry partner.')
      return { positive: t.id, negative: partner.id, lemma: t.lemma }
    })
  if (new Set(pairs.map((p) => p.negative)).size !== 6 || !abstractReason(text).closed)
    throw Error('Unresolved cyclic sum.')
  return {
    format: 'tensorscript/bianchi/1',
    source: text,
    indices: [a, b, c, d],
    names,
    assumptions: [{ line: 3, rule: 'torsionFree(A)', scope: 'field' }],
    terms,
    pairs,
    evidence: 'symbolic',
    leanTheorem: 'TensorScript.Bianchi.Exported.checked',
  }
}

export function bianchiLean(source: string, core: string, order?: number[]) {
  const p = bianchiProof(source)
  if (order) {
    if (
      order.length !== p.pairs.length ||
      new Set(order).size !== order.length ||
      order.some((i) => !Number.isInteger(i) || !p.pairs[i])
    )
      throw Error('Expected each cancellation once.')
    p.pairs = order.map((i) => p.pairs[i])
  }
  const quote = (s: string) => JSON.stringify(s)
  const terms = p.terms.map(({ slots, lemma }, i) => {
    const [u, v, w, z] = slots.map((k) => '(ρ ' + quote(k) + ')')
    const term =
      lemma === 'partialSym'
        ? 'Δ ' + z + ' (Γ ' + u + ' ' + v + ' ' + w + ') x'
        : 'contract indices (fun m => Γ ' + u + ' m ' + z + ' x * Γ m ' + v + ' ' + w + ' x)'
    return term
  })
  const pairs = p.pairs
    .map(({ positive, negative, lemma }, i) => {
      const left = p.terms.findIndex((t) => t.id === positive),
        right = p.terms.findIndex((t) => t.id === negative)
      const [u, v, w, z] = p.terms[left].slots.map((k) => '(ρ ' + quote(k) + ')')
      return (
        (lemma === 'partialSym' ? 'omit [CommRing K] in\n' : '') +
        'theorem pair' +
        (i + 1) +
        ' (h : TorsionFree Γ) :\n    ' +
        terms[left] +
        ' =\n    ' +
        terms[right] +
        ' :=\n  ' +
        lemma +
        ' Γ ' +
        (lemma === 'partialSym' ? 'Δ' : 'indices') +
        ' x ' +
        [u, v, z, w].join(' ') +
        ' h\n'
      )
    })
    .join('')
  const expr = terms
    .map((term, i) => {
      return (
        (i % 4 === 0 ? '(' : i % 2 ? ' -\n    ' : ' +\n    ') +
        term +
        (i % 4 === 3 ? ')' + (i === 11 ? '' : ' +\n  ') : '')
      )
    })
    .join('')
  return (
    core.trim() +
    '\n\nnamespace TensorScript.Bianchi.Exported\nopen Lean.Grind\n' +
    'def statement : Statement := ⟨' +
    [...p.indices, ...p.names].map(quote).join(', ') +
    '⟩\n' +
    'def source : String := ' +
    quote(p.source) +
    '\n' +
    'theorem sourceMatches : statement.render = source := by rfl\n' +
    'variable {I X K : Type} [CommRing K] (Γ : Connection I X K) (Δ : PartialOp I X K)\n' +
    '  (indices : List I) (x : X) (ρ : String → I)\n' +
    pairs +
    'def expanded : K :=\n  ' +
    expr +
    '\n' +
    'theorem expansionMatches : expanded Γ Δ indices x ρ = evaluate Γ Δ indices x ρ statement := by rfl\n' +
    'theorem replay (h : TorsionFree Γ) : expanded Γ Δ indices x ρ = 0 := by\n  unfold expanded\n' +
    p.pairs
      .map(
        ({ lemma }, i) =>
          '  have h' +
          (i + 1) +
          ' := pair' +
          (i + 1) +
          ' Γ ' +
          (lemma === 'partialSym' ? 'Δ' : 'indices') +
          ' x ρ h\n',
      )
      .join('') +
    '  grind\n' +
    'theorem checked (h : TorsionFree Γ) : statement.render = source ∧ evaluate Γ Δ indices x ρ statement = 0 := by\n' +
    '  exact ⟨sourceMatches, (expansionMatches Γ Δ indices x ρ).symm.trans (replay Γ Δ indices x ρ h)⟩\n' +
    '#print axioms checked\nend TensorScript.Bianchi.Exported\n'
  )
}
