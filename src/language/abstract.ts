import { expandConnection } from './connection.ts'
import { annotation, checkName } from './syntax.ts'
import { axesOf, fail } from './types.ts'

export type Factor = { name: string; indices: string[] }
export type Rule = { name: string; kind: string; slots: number[]; line: number }
type Product = { factors: Factor[]; sign: number }
export const isAbstract = (s: string) => /^\s*abstract\s+/m.test(s)

export function parseAbstract(source: string) {
  const expansion = /^\s*connection\s+/m.test(source) ? expandConnection(source) : undefined
  return { ...parseIndexed(expansion?.expanded ?? source), ...(expansion ? { expansion } : {}) }
}
function parseIndexed(source: string) {
  if (source.length > 32768) fail(0, 'Limit abstract source to 32768 characters.')
  const spaces: string[] = [],
    rules: Rule[] = []
  const symbols = new Map<string, string[]>(),
    nodes = new Map<string, { name: string; line: number; terms: Product[] }>()
  const goal: { name: string; weight: number }[] = []
  let free: string | undefined
  for (const [i, row] of source.split(/\r?\n/).entries()) {
    const line = i + 1,
      text = row.split('#')[0].trim()
    if (!text) continue
    if (goal.length) fail(line, 'The proof request must be last.')
    const fresh = (s: string) => {
      checkName(s, line)
      if (s === 'zero' || spaces.includes(s) || symbols.has(s) || nodes.has(s))
        fail(line, 'Choose a fresh name.')
    }
    const decl = /^abstract\s+(\w+)$/.exec(text)
    if (decl && !symbols.size) {
      fresh(decl[1])
      spaces.push(decl[1])
      continue
    }
    if (!spaces.length) fail(line, 'Start with abstract V.')
    const sym = /^symbol\s+(\w+)\s*:\s*(.+)$/.exec(text)
    if (sym && !nodes.size) {
      fresh(sym[1])
      const axes = axesOf(
        annotation(
          sym[2],
          line,
          spaces.map((name) => ({ name, line, dimension: 1 })),
        ),
      )
      if (axes.length > 12) fail(line, 'Use up to 12 slots.')
      symbols.set(sym[1], axes)
      continue
    }
    const rule =
      /^assume\s+(symmetric|antisymmetric|cyclic)\(\s*(\w+)\s*,\s*(\d+(?:\s*,\s*\d+)*)\s*\)$/.exec(
        text,
      )
    if (rule && !nodes.size) {
      const [, kind, name, args] = rule,
        axes = symbols.get(name),
        slots = args.split(',').map(Number)
      if (
        !axes ||
        slots.length !== (kind === 'cyclic' ? 3 : 2) ||
        new Set(slots).size !== slots.length ||
        slots.some((j) => !axes[j - 1] || axes[j - 1] !== axes[slots[0] - 1])
      )
        fail(line, 'Choose distinct slots of identical space and variance.')
      if (rules.length >= 16) fail(line, 'Use up to sixteen assumptions.')
      rules.push({ kind, name, slots, line })
      continue
    }
    const proof = /^prove\s+(.+?)\s*=\s*zero$/.exec(text)
    const eq = /^(\w+)\s*=\s*(.+)$/.exec(text)
    if (!proof && !eq)
      fail(line, 'Expected a symbol, signed swap, cyclic assumption, indexed sum or proof.')
    const expression = proof?.[1] ?? eq![2],
      terms: Product[] = []
    const pieces = expression.trim().split(/(?=[+-])/)
    if (pieces.length > 24) fail(line, 'Use up to 24 summands.')
    for (const part of pieces) {
      const sign = part.startsWith('-') ? -1 : 1
      const body = part.replace(/^[+-]\s*/, '').trim()
      if (proof) {
        const x = /^(?:(\d{1,4})\s+)?([A-Za-z]\w*)$/.exec(body)
        if (!x || !nodes.has(x[2]) || Number(x[1]) === 0)
          fail(line, 'Use signed names with optional nonzero integer multipliers.')
        goal.push({ name: x[2], weight: sign * Number(x[1] ?? 1) })
        continue
      }
      const seen = new Map<string, string[]>(),
        factors: Factor[] = []
      let rest = body
      while (rest) {
        const m = /^(\w+)\[([^\]]*)\]/.exec(rest)
        if (!m || !symbols.has(m[1])) fail(line, 'Expected a declared symbol with signed indices.')
        const axes = symbols.get(m[1])!,
          indices = m[2].trim() ? m[2].split(',').map((s) => s.trim()) : []
        if (axes.length !== indices.length) fail(line, 'Wrong slot count for ' + m[1])
        indices.forEach((v, k) => {
          if (!/^[\^_][a-zA-Z]\w{0,15}$/.test(v) || v.startsWith('_') !== axes[k].endsWith('*'))
            fail(line, 'Incorrect index or variance at ' + v)
          const key = v.slice(1)
          seen.set(key, [...(seen.get(key) ?? []), axes[k]])
        })
        factors.push({ name: m[1], indices })
        rest = rest.slice(m[0].length).trim()
      }
      if (!factors.length || factors.length > 6) fail(line, 'Use one to six factors.')
      const signature: string[] = []
      let dummy = 0
      for (const [key, axes] of seen) {
        if (axes.length === 1) signature.push(key + ':' + axes[0])
        else if (
          axes.length === 2 &&
          axes.includes(axes[0].replace('*', '')) &&
          axes.includes(axes[0].replace('*', '') + '*')
        )
          dummy++
        else fail(line, 'Repeated index ' + key + ' must pair a space with its dual.')
      }
      if (dummy > 4) fail(line, 'Use up to four dummy pairs per product.')
      const sig = signature.sort().join(' ')
      free ??= sig
      if (free !== sig) fail(line, 'Free indices must have identical names, spaces and variance.')
      terms.push({ factors, sign })
    }
    if (eq) {
      fresh(eq[1])
      nodes.set(eq[1], { name: eq[1], line, terms })
    }
  }
  if (!goal.length) fail(0, 'Finish with prove X + Y = zero.')
  return {
    spaces,
    symbols: Object.fromEntries(symbols),
    rules,
    nodes: [...nodes.values()],
    goal,
    free,
  }
}
