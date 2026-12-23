import { checkEquations } from './theorems.ts'
type Block = {
  name: string
  line: number
  parents: string[]
  body: { line: number; text: string }[]
}
const id = /^[a-zA-Z]\w*$/

// Parents must precede children. Each ancestor contributes declarations exactly
// once even through a diamond. Never merge two independent same-name premises.
function blocks(source: string) {
  if (source.length > 32768) throw Error('Theory file exceeds 32 KiB.')
  const all = new Map<string, Block>()
  let scope: Block | undefined
  for (const [i, raw] of source.split('\n').entries()) {
    const text = raw.split('#')[0].trim(),
      line = i + 1
    if (!text) continue
    const fail = (message: string) => Error('Line ' + line + ' · ' + message)
    if (!scope) {
      const m = /^theory\s+([A-Za-z]\w*)(?:\s+extends\s+(.+))?$/.exec(text)
      if (!m || all.has(m[1]) || all.size >= 32)
        throw fail('Expected a fresh theory name (maximum 32).')
      scope = { name: m[1], line, parents: [], body: [] }
      if (m[2]) scope.parents = m[2].split(',').map((t) => t.trim())
    } else if (text === 'end') {
      if (new Set(scope.parents).size !== scope.parents.length) throw fail('Duplicate parent.')
      for (const p of scope.parents)
        if (!id.test(p) || !all.has(p)) throw fail('Unknown or forward parent ' + p)
      all.set(scope.name, scope)
      scope = undefined
    } else if (text.startsWith('extends ') && !scope.body.length && !scope.parents.length) {
      scope.parents = text
        .slice(8)
        .split(',')
        .map((t) => t.trim())
    } else scope.body.push({ line, text })
  }
  if (scope || !all.size) throw Error('Expected a complete theory ending in end.')
  return all
}
export function theoryProgram(text: string, selected?: string) {
  const source = text.replaceAll('\r\n', '\n')
  const all = blocks(source)
  const target = selected ?? [...all.keys()].at(-1)!
  if (!all.has(target)) throw Error('Unknown theory ' + target)
  let lean = ''
  const theories = [...all.values()].map((block) => {
    const ancestors = new Set<string>()
    function visit(b: Block) {
      if (ancestors.has(b.name)) return
      b.parents.forEach((p) => visit(all.get(p)!))
      ancestors.add(b.name)
    }
    visit(block)
    const owners = new Map<number, string>()
    const entries = Array.from(ancestors).flatMap((k) =>
      all.get(k)!.body.map((row) => {
        owners.set(row.line, k)
        return row
      }),
    )
    // Keep the original coordinates for diagnostics and visualization.
    const lines = source.split('\n').map(() => '')
    for (const e of entries) lines[e.line - 1] = e.text
    const checked = checkEquations(lines.join('\n'), true)
    if (block.name === target) lean = checked.lean
    const declared = entries.flatMap(({ line, text }) => {
      const m = /^(object|def|lemma|theorem|axiom)\s+([A-Za-z]\w*)/.exec(text)
      return m ? [{ id: owners.get(line) + '.' + m[2], kind: m[1], name: m[2], line, text }] : []
    })
    const byName = new Map(declared.map((d) => [d.name, d]))
    const qualified = (name: string) => byName.get(name)!.id
    const premises = declared.filter((d) => d.kind === 'axiom').map((d) => d.id)
    const graph = new Map(checked.report.proof.map((p) => [p.name, p]))
    const nodes = checked.report.proof.map((n) => {
      const direct = [...new Set(n.uses.map((u) => qualified(u.name)))]
      const seen = new Set<string>()
      function walk(name: string) {
        if (seen.has(name)) return
        seen.add(name)
        for (const u of graph.get(name)!.uses) walk(u.name)
      }
      walk(n.name)
      const dependencies = [...seen].map(qualified)
      const required = premises.filter((k) => dependencies.includes(k))
      return {
        ...n,
        audit: {
          withoutCitations: n.audit!.withoutCitations,
          restates: n.audit!.restates.map(qualified),
        },
        id: qualified(n.name),
        origin: owners.get(n.line)!,
        direct,
        dependencies,
        directAxioms: required.filter((k) => direct.includes(k)),
        viaLemmas: required.filter((k) => !direct.includes(k) && k !== qualified(n.name)),
        required,
        unused: premises.filter((k) => !required.includes(k)),
      }
    })
    return {
      name: block.name,
      line: block.line,
      parents: block.parents,
      ancestors: [...ancestors].slice(0, -1),
      declared,
      premises,
      nodes,
    }
  })
  return {
    lean,
    report: {
      format: 'tensorscript/theories/1',
      source,
      selected: target,
      theories,
      evidence: 'conditional-symbolic',
    },
  }
}
export function theoryImpact(text: string, premise: string) {
  const { report } = theoryProgram(text)
  if (!report.theories.some((t) => t.premises.includes(premise)))
    throw Error('Expected a qualified axiom name such as Metric.symmetric.')
  const affected = new Set<string>(),
    unaffected = new Set<string>()
  for (const t of report.theories)
    for (const n of t.nodes) {
      if (n.kind === 'axiom' || n.origin !== t.name) continue
      ;(n.required.includes(premise) ? affected : unaffected).add(n.id)
    }
  return { premise, affected: [...affected], unaffected: [...unaffected] }
}

// A proof slice is structural, not a claim that the hypotheses are minimal.
export function theoryDependencies(text: string, target: string) {
  const { report } = theoryProgram(text)
  const scope = report.theories.find((t) => t.name === target.split('.')[0])
  const goal = scope?.nodes.find((n) => n.id === target && n.kind !== 'axiom')
  if (!scope || !goal) throw Error('Expected a qualified lemma or theorem name.')
  const proof = scope.nodes.filter((n) => goal.dependencies.includes(n.id))
  return {
    target,
    statement: goal.goal,
    assumptions: goal.assumptions,
    audit: goal.audit,
    required: goal.required,
    unused: goal.unused,
    steps: proof.map((n) => ({
      id: n.id,
      line: n.line,
      kind: n.kind,
      rule: n.rule,
      statement: n.goal,
      audit: n.audit,
      uses: n.direct,
    })),
  }
}
