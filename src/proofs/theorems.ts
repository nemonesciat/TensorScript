import { prelude } from './theorem-lean.ts'
// First-order equations in a possibly noncommutative differential ring.
// Keep direction variables distinct from scalar expressions. No raw Lean input.
type Sort = 'I' | 'R' | 'T1' | 'T2' | 'T3' | 'T4'
type Param = { name: string; sort: Sort }
type Expr = { op: string; args: Expr[]; sort: Sort }
type Def = { params: Param[]; body: Expr }
type Claim = { params: Param[]; lhs: Expr; rhs: Expr; commuting: boolean; differential: boolean }
type Use = { name: string; args: Expr[]; reverse: boolean; through?: string }
const binary = (op: string) => ['+', '-', '*'].includes(op)
const quote = (e: Expr): string =>
  binary(e.op)
    ? '(' + quote(e.args[0]) + e.op + quote(e.args[1]) + ')'
    : e.op + (e.args.length ? '(' + e.args.map(quote).join(',') + ')' : '')
const paramsOf = (s: string) => {
  const seen = new Set<string>()
  return s.split(',').map((p) => {
    const m = /^([a-zA-Z]\w*)\s*:\s*([IR]|\[I(?:\s+I){0,3}\])$/.exec(p.trim())
    if (!m || seen.has(m[1]) || m[1] === 'D')
      throw Error('Expected distinct binders of type I, R or [I ... I].')
    seen.add(m[1])
    return {
      name: m[1],
      sort: (m[2].startsWith('[') ? 'T' + (m[2].split('I').length - 1) : m[2]) as Sort,
    }
  })
}
function parse(s: string, params: Param[], defs: Map<string, Def>, claims?: Map<string, Claim>) {
  const tokens = s.match(/[A-Za-z]\w*|[^\s]/g) ?? []
  if (tokens.length > 400) throw Error('Expression too long.')
  let n = 0
  function take(w: string) {
    if (tokens[n++] !== w) throw Error('Expected ' + w)
  }
  function read(min = 0): Expr {
    const op = tokens[n++]
    let e: Expr
    if (op === '(') {
      e = read()
      take(')')
    } else if (tokens[n] === '[') {
      const sort = params.find((p) => p.name === op)?.sort
      if (!sort?.startsWith('T')) throw Error('Expected indexed field ' + op)
      take('[')
      const args = Array.from({ length: Number(sort[1]) }, (_, i) => {
        if (i) take(',')
        const a = read()
        if (a.sort !== 'I') throw Error('A field index must have type I.')
        return a
      })
      take(']')
      e = { op: '@' + op, args, sort: 'R' }
    } else if (tokens[n] === '(') {
      const target = claims && n === 1 ? claims.get(op) : defs.get(op)
      const signature =
        op === 'D' && !(claims && n === 1) ? [{ sort: 'I' }, { sort: 'R' }] : target?.params
      if (!signature) throw Error('Unknown or forward reference ' + op)
      take('(')
      const args = signature.map(({ sort }, i) => {
        if (i) take(',')
        const a = read()
        if (a.sort !== sort) throw Error(op + ' argument ' + (i + 1) + ' expects ' + sort)
        return a
      })
      take(')')
      e = { op, args, sort: 'R' }
    } else {
      const sort = op === '0' ? 'R' : params.find((p) => p.name === op)?.sort
      if (!sort) throw Error('Unbound variable ' + op)
      e = { op, args: [], sort }
    }
    while (binary(tokens[n])) {
      const prec = tokens[n] === '*' ? 2 : 1
      if (prec < min) break
      const op = tokens[n++],
        b = read(prec + 1)
      if (e.sort !== 'R' || b.sort !== 'R') throw Error('Ring operation requires R.')
      e = { op, args: [e, b], sort: 'R' }
    }
    return e
  }
  const expr = read()
  if (
    n !== tokens.length ||
    expr.sort !== 'R' ||
    (claims && (!claims.has(expr.op) || tokens[0] !== expr.op || tokens[1] !== '('))
  )
    throw Error('Invalid expression or lemma application.')
  return expr
}
function replace(e: Expr, params: Param[], args: Expr[]): Expr {
  const i = params.findIndex((p) => p.name === e.op)
  if (i >= 0 && !e.args.length) return args[i]
  const field = e.op.startsWith('@') ? params.findIndex((p) => p.name === e.op.slice(1)) : -1
  return {
    ...e,
    op: field < 0 ? e.op : '@' + args[field].op,
    args: e.args.map((x) => replace(x, params, args)),
  }
}
type Term = { sign: number; word: string[][] }
const neg = (p: Term[]) => p.map((t) => ({ ...t, sign: -t.sign }))
function unfoldOnce(claim: Claim, defs: Map<string, Def>) {
  const { lhs, rhs } = claim
  const def = defs.get(lhs.op)
  if (!def || !lhs.args.length || quote(replace(def.body, def.params, lhs.args)) !== quote(rhs))
    throw Error('Expected one exact unfolding on the left.')
  const width = (e: Expr): number =>
    ['+', '-'].includes(e.op) ? width(e.args[0]) + width(e.args[1]) : e.op === '0' ? 0 : 1
  return 2 * width(rhs)
}
function check(claim: Claim, uses: Use[], defs: Map<string, Def>, claims: Map<string, Claim>) {
  let fuel = 50000
  const bound = (size: number) => {
    if (size > 4096 || (fuel -= size + 1) < 0) throw Error('Proof expansion limit exceeded.')
  }
  function poly(e: Expr, depth = 0): Term[] {
    if (depth > 128) throw Error('Expansion depth exceeded.')
    bound(1)
    if (e.op === '0') return []
    const rec = (t: Expr) => poly(t, depth + 1)
    const [a, b] = e.args
    if (binary(e.op) && (e.op !== '*' || !uses.length)) {
      const p = rec(a),
        q = rec(b)
      bound(e.op === '*' ? p.length * q.length : p.length + q.length)
      if (e.op === '*')
        return p.flatMap((x) =>
          q.map((y) => ({ sign: x.sign * y.sign, word: [...x.word, ...y.word] })),
        )
      return [...p, ...(e.op === '+' ? q : neg(q))]
    }
    if (!uses.length && e.op === 'D') {
      const p = rec(b)
      bound(p.reduce((sum, t) => sum + t.word.length, 0))
      return p.flatMap(({ sign, word }) =>
        word.map((atom, i) => {
          const dirs = [a.op, ...atom.slice(1)]
          if (claim.commuting) dirs.sort()
          return { sign, word: word.map((v, k) => (i === k ? [atom[0], ...dirs] : v)) }
        }),
      )
    }
    const def = defs.get(e.op)
    if (!uses.length && def && e.args.length) return rec(replace(def.body, def.params, e.args))
    return [{ sign: 1, word: [[quote(e)]] }]
  }
  const terms = [...poly(claim.lhs), ...neg(poly(claim.rhs))]
  for (const use of uses) {
    const c = claims.get(use.name)!
    const inst = (e: Expr) => {
      const value = replace(e, c.params, use.args)
      return poly(use.through ? { op: use.through, args: [value], sort: 'R' } : value)
    }
    const delta = [...inst(c.lhs), ...neg(inst(c.rhs))]
    terms.push(...(use.reverse ? delta : neg(delta)))
  }
  const counts = new Map<string, number>()
  for (const { word, sign } of terms) {
    const key = JSON.stringify(word)
    counts.set(key, (counts.get(key) ?? 0) + sign)
  }
  for (const [key, n] of counts) if (n) throw Error('Uncancelled term ' + n + ' × ' + key)
  return terms.length
}

// Diagnostics never supply proof steps. Test the statement again without
// cited equations, preserving ordered products and the ambient calculus.
function auditEquation(
  c: Claim,
  defs: Map<string, Def>,
  claims: Map<string, Claim>,
  deps: string[],
) {
  const restates = deps.filter((name) => {
    const p = claims.get(name)!
    if (p.params.length !== c.params.length || p.params.some((v, i) => v.sort !== c.params[i].sort))
      return false
    const args = c.params.map((v) => ({ op: v.name, sort: v.sort, args: [] }))
    const x = quote(replace(p.lhs, p.params, args)),
      y = quote(replace(p.rhs, p.params, args))
    return (x === quote(c.lhs) && y === quote(c.rhs)) || (x === quote(c.rhs) && y === quote(c.lhs))
  })
  if (quote(c.lhs) === quote(c.rhs)) return { withoutCitations: 'reflexive', restates }
  for (const [lhs, rhs] of [
    [c.lhs, c.rhs],
    [c.rhs, c.lhs],
  ]) {
    const d = defs.get(lhs.op)
    if (d && lhs.args.length && quote(replace(d.body, d.params, lhs.args)) === quote(rhs))
      return { withoutCitations: 'unfold', restates }
  }
  for (const commuting of c.commuting ? [false, true] : [false]) {
    try {
      check({ ...c, commuting }, [], defs, claims)
      return { withoutCitations: commuting ? 'commuting' : 'normalize', restates }
    } catch (e) {
      const message = (e as Error).message
      if (message.includes('limit exceeded') || message.includes('depth exceeded'))
        return { withoutCitations: 'limit', restates }
      if (!message.startsWith('Uncancelled term')) throw e
    }
  }
  return { withoutCitations: 'unresolved', restates }
}

export function theoremProgram(source: string) {
  return checkEquations(source, false)
}

// Theory mode makes every named postulate a local hypothesis of exactly the
// declarations that cite it, including through another lemma.
export function checkEquations(source: string, theory: boolean) {
  const objects: Param[] = []
  const captures = new Map<string, Param[]>()
  const predicates = new Map<string, string>()
  const requirements = new Map<string, string[]>()
  const supplied = (key: string) => (captures.get(key) ?? []).map((p) => ' v_' + p.name).join('')
  const bindersFor = (ps: Param[]) =>
    ps
      .map(
        (p) =>
          ' (v_' +
          p.name +
          ' : ' +
          (p.sort.startsWith('T') ? 'I → '.repeat(Number(p.sort[1])) + 'R' : p.sort) +
          ')',
      )
      .join('')

  if (source.length > 32768) throw Error('Theorem file too long.')
  source = source.replaceAll('\r\n', '\n')
  const lines = source
    .split(/\r?\n/)
    .map((s, i) => ({ s: s.split('#')[0].trim(), line: i + 1 }))
    .filter((t) => t.s)
  const defs = new Map<string, Def>(),
    claims = new Map<string, Claim>(),
    calculus = new Set<string>()
  const proof = [] as {
    name: string
    kind: string
    line: number
    rule: string
    terms: number
    assumptions: string[]
    uses: Use[]
    goal: string
    audit?: ReturnType<typeof auditEquation>
  }[]
  const lean = [prelude]
  let final = false
  for (let n = 0; n < lines.length; n++) {
    const { s, line } = lines[n]
    try {
      if (theory && s.startsWith('object ')) {
        const ps = paramsOf(s.slice(7))
        if (
          ps.length !== 1 ||
          objects.some((p) => p.name === ps[0].name) ||
          defs.has(ps[0].name) ||
          claims.has(ps[0].name)
        )
          throw Error('Expected one fresh object.')
        objects.push(ps[0])
        continue
      }
      const header = /^(axiom|def|lemma|theorem)\s+([A-Za-z]\w*)\(([^()]*)\)\s*([:=])\s*(.+)$/.exec(
        s,
      )
      if (!header || (!theory && header[1] === 'axiom')) throw Error('Expected a declaration.')
      const [, kind, name, binders, sep, body] = header
      if (
        objects.some((p) => p.name === name) ||
        name === 'D' ||
        claims.has(name) ||
        defs.has(name)
      )
        throw Error('Duplicate or reserved name ' + name)
      const params = theory && kind !== 'def' && !binders.trim() ? [] : paramsOf(binders)
      if (
        params.some(
          (p) =>
            objects.some((o) => o.name === p.name) ||
            defs.has(p.name) ||
            claims.has(p.name) ||
            p.name === name,
        )
      )
        throw Error('Binder shadows a declaration.')
      const scope = [...objects, ...params]
      const read = (expr: string) => parse(expr, scope, defs)
      const capture = (exprs: Expr[], uses: Use[] = []) => {
        const ids = new Set<string>()
        function visit(e: Expr) {
          ids.add(e.op.replace(/^@/, ''))
          e.args.forEach(visit)
        }
        exprs.forEach(visit)
        for (const u of uses) {
          ids.add(u.name)
          if (u.through) ids.add(u.through)
          u.args.forEach(visit)
        }
        for (const id of ids) for (const p of captures.get(id) ?? []) ids.add(p.name)
        captures.set(
          name,
          objects.filter((p) => ids.has(p.name)),
        )
      }
      const needs = (e: Expr): boolean => e.op === 'D' || calculus.has(e.op) || e.args.some(needs)
      function render(e: Expr): string {
        const args = e.args.map(render)
        if (binary(e.op)) return '(' + args.join(' ' + e.op + ' ') + ')'
        if (e.op === '0') return '(0 : R)'
        if (!args.length) return 'v_' + e.op
        if (e.op.startsWith('@')) return '(v_' + e.op.slice(1) + ' ' + args.join(' ') + ')'
        return (
          '(' +
          (e.op === 'D'
            ? 'C.d'
            : 'ts_' + e.op + (calculus.has(e.op) ? ' C' : '') + supplied(e.op)) +
          ' ' +
          args.join(' ') +
          ')'
        )
      }
      const signature = (diff: boolean) =>
        'ts_' +
        name +
        (diff ? ' (C : Calculus I R)' : '') +
        bindersFor(captures.get(name) ?? []) +
        bindersFor(params)
      if (kind === 'def') {
        if (sep !== '=') throw Error('Expected definition.')
        const value = read(body)
        capture([value])
        if (needs(value)) calculus.add(name)
        lean.push('def ' + signature(needs(value)) + ' : R := ' + render(value))
        defs.set(name, { params, body: value })
        continue
      }
      const sides = body.split('=')
      if (sep !== ':' || sides.length !== 2) throw Error('Expected one equation.')
      const [lhs, rhs] = sides.map(read)
      if (kind === 'axiom') {
        capture([lhs, rhs])
        const differential = needs(lhs) || needs(rhs)
        predicates.set(
          name,
          '(h_' +
            name +
            ' : ' +
            (params.length ? '∀' + bindersFor(params) + ', ' : '') +
            render(lhs) +
            ' = ' +
            render(rhs) +
            ')',
        )
        requirements.set(name, [name])
        claims.set(name, { params, lhs, rhs, differential, commuting: false })
        proof.push({
          kind,
          name,
          line,
          rule: 'premise',
          audit: auditEquation(
            { params, lhs, rhs, differential, commuting: false },
            defs,
            claims,
            [],
          ),
          terms: 0,
          assumptions: differential ? ['Ring', 'Calculus'] : ['Ring'],
          uses: [],
          goal: body,
        })
        continue
      }
      const commuting = lines[n + 1]?.s === 'assume commuting'
      if (commuting) n++
      const uses: Use[] = []
      while (lines[n + 1]?.s.startsWith('use ')) {
        const parts = lines[++n].s
          .slice(4)
          .trim()
          .split(/\s+through\s+/)
        const [call, through] = parts
        if (parts.length > 1) {
          const f = defs.get(through)
          if (parts.length !== 2 || !f || f.params.length !== 1 || f.params[0].sort !== 'R')
            throw Error('Transport needs one unary R definition.')
        }
        const e = parse(call.replace(/^-\s*/, ''), scope, defs, claims)
        if (claims.get(e.op)!.commuting && !commuting)
          throw Error(e.op + ' requires assume commuting.')
        uses.push({
          name: e.op,
          args: e.args,
          reverse: call.startsWith('-'),
          ...(through ? { through } : {}),
        })
      }
      const rule = uses.length ? 'sum' : lines[n + 1]?.s === 'unfold' ? 'unfold' : 'normalize'
      if (lines[++n]?.s !== rule) throw Error('Expected ' + rule + '.')
      const differential =
        commuting ||
        needs(lhs) ||
        needs(rhs) ||
        uses.some(
          (u) =>
            claims.get(u.name)!.differential ||
            u.args.some(needs) ||
            !!(u.through && calculus.has(u.through)),
        )
      capture([lhs, rhs], uses)
      const deps = [...new Set(uses.flatMap((u) => requirements.get(u.name) ?? []))]
      requirements.set(name, deps)
      const claim = { params, lhs, rhs, differential, commuting }
      const terms = rule === 'unfold' ? unfoldOnce(claim, defs) : check(claim, uses, defs, claims)
      const assumptions = [
        'Ring',
        ...(differential ? ['Calculus'] : []),
        ...(commuting ? ['Commutes'] : []),
      ]
      proof.push({
        kind,
        name,
        line,
        rule,
        terms,
        assumptions,
        uses,
        goal: body,
        ...(theory ? { audit: auditEquation(claim, defs, claims, deps) } : {}),
      })
      const head =
        'theorem ' +
        signature(differential) +
        deps.map((id) => ' ' + predicates.get(id)).join('') +
        (commuting ? ' (h : Commutes C)' : '') +
        ' :\n    ' +
        render(lhs) +
        ' = ' +
        render(rhs) +
        ' := by'
      const steps = uses.map((u, i) => {
        const c = claims.get(u.name)!
        const call =
          (predicates.has(u.name)
            ? 'h_' + u.name
            : 'ts_' + u.name + (c.differential ? ' C' : '') + supplied(u.name)) +
          ' ' +
          u.args.map(render).join(' ') +
          (predicates.has(u.name)
            ? ''
            : requirements
                .get(u.name)!
                .map((id) => ' h_' + id)
                .join('')) +
          (c.commuting ? ' h' : '')
        const proof = '(' + call + ')' + (u.reverse ? '.symm' : '')
        const map = u.through
          ? 'ts_' + u.through + (calculus.has(u.through) ? ' C' : '') + supplied(u.through)
          : ''
        return '  have step' + i + ' := ' + (map ? 'congrArg (' + map + ') (' + proof + ')' : proof)
      })
      if (rule === 'normalize') {
        const used = new Set<string>()
        function visit(e: Expr) {
          const def = defs.get(e.op)
          if (def && !used.has(e.op)) {
            used.add(e.op)
            visit(def.body)
          }
          e.args.forEach(visit)
        }
        visit(lhs)
        visit(rhs)
        const simp = [...used].map((k) => 'ts_' + k)
        if (differential) simp.push('C.add', 'C.sub', 'C.mul', 'C.zero')
        if (commuting) {
          steps.push('  unfold Commutes at h')
          simp.push('h')
        }
        if (simp.length) steps.push('  try simp only [' + simp.join(', ') + ']')
      }
      steps.push(rule === 'unfold' ? '  rfl' : '  all_goals grind')
      lean.push([head, ...steps].join('\n'))
      if (kind === 'theorem') {
        final = true
        lean.push('#print axioms ts_' + name)
      }
      claims.set(name, claim)
    } catch (error) {
      throw Error('Line ' + line + ' (' + s.split('(')[0] + '): ' + (error as Error).message)
    }
  }
  if (!final && !theory) throw Error('Include at least one theorem.')
  lean.push('end TensorScript.Equations\n')
  const byName = new Map(proof.map((p) => [p.name, p]))
  const targets = proof
    .filter((p) => p.kind === 'theorem')
    .map((p) => {
      const seen = new Set<string>()
      function visit(name: string) {
        if (seen.has(name)) return
        seen.add(name)
        for (const u of byName.get(name)!.uses) visit(u.name)
      }
      visit(p.name)
      const nodes = proof.filter((node) => seen.has(node.name))
      return {
        name: p.name,
        dependencies: nodes.map((t) => t.name),
        totalTerms: nodes.reduce((a, t) => a + t.terms, 0),
        peakTerms: Math.max(...nodes.map((t) => t.terms)),
        applications: nodes.reduce((a, t) => a + t.uses.length, 0),
      }
    })
  return {
    lean: lean.join('\n\n'),
    report: {
      format: 'tensorscript/equations/1',
      source,
      proof,
      targets,
      evidence: 'symbolic',
      cost: {
        totalTerms: proof.reduce((a, t) => a + t.terms, 0),
        peakTerms: Math.max(...proof.map((t) => t.terms)),
        applications: proof.reduce((a, t) => a + t.uses.length, 0),
      },
    },
  }
}
