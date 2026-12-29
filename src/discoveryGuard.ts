import {
  expand,
  invent,
  parse,
  scores,
  type Rule,
  type GainContext,
} from './recursiveVocabulary.ts'

export const methods = ['exact', 'absent', 'packing', 'potential'] as const
type Method = (typeof methods)[number]
export type Policy = Method[]
export function uniform(m: Method): Policy {
  return Array(4).fill(m)
}
// One search unit for each inspected start, old-token pair, or potential test.
// Remaining host work is visible in the separate timing experiment.
export function bound(c: GainContext, m: Method) {
  const {
    names,
    plan,
    candidate: { left, right },
    w,
  } = c
  const word = names[left] + names[right]
  let work = 0,
    upper = 0,
    lower = 0
  if (m === 'exact') return { work }
  for (let i = 0; i + word.length <= w.length;) {
    work++
    if (!w.startsWith(word, i)) {
      i++
      continue
    }
    if (m === 'absent') return { work }
    if (m === 'potential') {
      work++
      if (plan.d[i] <= 1 + plan.d[i + word.length]) {
        i++
        continue
      }
    }
    upper++
    i += word.length
  }
  if (upper === 0) return { work, gain: 0 }
  for (let i = 0; i + 1 < plan.tokens.length;) {
    work++
    if (plan.tokens[i] === left && plan.tokens[i + 1] === right) {
      lower++
      i += 2
      if (lower === upper) return { work, gain: lower }
    } else i++
  }
  return { work }
}
export function discover(history: string[], policy: Policy, calibrate = false) {
  if (policy.length !== 4 || policy.some((m) => !methods.includes(m))) throw Error('invalid policy')
  const losses = Array.from({ length: 4 }, () => methods.map(() => 0)),
    gains: number[] = []
  let work = 0,
    full = 0,
    shadow = 0
  const result = invent(history, false, (c) => {
    const d = c.bank.length,
      price = c.w.length * (c.names.length + 1)
    const pick = policy[d],
      b = bound(c, pick)
    work += b.work
    let gain = b.gain
    if (gain === undefined) {
      work += price
      full++
      gain = c.plan.tokens.length - parse(c.w, [...c.bank, c.candidate]).tokens.length
    }
    gains.push(gain)
    if (calibrate) {
      methods.forEach((m, j) => {
        const other = m === pick ? b : bound(c, m)
        if (m !== pick) shadow += other.work
        if (other.gain !== undefined && other.gain !== gain) throw Error('invalid shortcut')
        losses[d][j] += other.work + (other.gain === undefined ? price : 0)
      })
    }
    return gain
  })
  // Candidate search counts only. Every arm also runs the same TensorScript gain contractions.
  return { ...result, work, full, shadow, gains, losses }
}
// Synthesize the cheapest depth-indexed policy from calibration traces.
export function specialize(samples: ReturnType<typeof discover>[]): Policy {
  if (samples.length < 1 || samples.length > 8) throw Error('one to eight samples')
  return [0, 1, 2, 3].map((d) => {
    const totals = scores(methods.map((_, j) => samples.map((s) => s.losses[d][j])))
    return methods[totals.indexOf(Math.min(...totals))]
  })
}
// A generated law is polymorphic over all monoids. Names are local to this snapshot.
export function leanBank(bank: Rule[]) {
  const names = expand(bank)
  const lines = [
    'import ATG.DiscoveryGuard',
    'namespace ATG.GeneratedBank',
    'variable {M : Type} [Monoid M]',
  ]
  for (const [i, { left, right }] of bank.entries()) {
    const ref = (j: number) => (j < 2 ? names[j] : '(t' + j + ' L R)')
    const id = i + 2
    lines.push('def t' + id + ' (L R : M) : M := ' + ref(left) + ' * ' + ref(right))
    const defs = new Set<string>()
    function collect(j: number) {
      if (j < 2 || defs.has('t' + j)) return
      defs.add('t' + j)
      collect(bank[j - 2].left)
      collect(bank[j - 2].right)
    }
    collect(id)
    if (names[id].length > 2) defs.add('mul_assoc')
    lines.push(
      'theorem rule' +
        id +
        ' (L R : M) : t' +
        id +
        ' L R = ' +
        names[id].split('').join(' * ') +
        ' := by',
      '  simp only [' + [...defs].join(', ') + ']',
      '#print axioms rule' + id,
    )
  }
  return lines.concat('end ATG.GeneratedBank', '').join('\n')
}
