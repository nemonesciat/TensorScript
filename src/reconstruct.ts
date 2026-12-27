import { dyadic, fraction } from './observation.ts'

export const quantities = ['trace', 'determinant', 'symmetric', 'norm2', 'area2'] as const
export type Experiment = {
  values: number[]
  levels?: number[]
  quantity: (typeof quantities)[number]
  visible: number[]
  costs?: number[]
}
const cells = Array.from({ length: 9 }, (_, i) => i)
const masks = Array.from({ length: 512 }, (_, i) => i)
const indices = (mask: number) => cells.filter((i) => mask & (1 << i))

// Mark all sets of hidden coordinates containing a distinguishing difference.
// A mask suffices iff its complement contains no such difference.
function bestMask(bad: Uint8Array, available: number, cost: (mask: number) => number) {
  for (const bit of cells) for (const m of masks) if (m & (1 << bit)) bad[m] |= bad[m ^ (1 << bit)]
  let best = available
  for (const m of masks)
    if ((m & available) === m && !bad[511 ^ m] && cost(m) < cost(best)) best = m
  return { cells: indices(best), cost: cost(best) }
}

export function observationFamily(input: Experiment) {
  const {
    values,
    quantity,
    visible,
    levels = cells.map(() => 1),
    costs = cells.map(() => 1),
  } = input
  function nine(a: number[]) {
    return Array.isArray(a) && a.length === 9 && cells.every((i) => Number.isFinite(a[i]))
  }
  if (
    !nine(values) ||
    !nine(levels) ||
    cells.some((i) => levels[i] === 0 || (values[i] !== 0 && values[i] !== levels[i]))
  )
    throw Error('Each entry must equal zero or its declared finite nonzero level.')
  if (!nine(costs) || costs.some((c) => !Number.isInteger(c) || c < 1 || c > 1000))
    throw Error('Use nine read costs from 1 to 1000.')
  if (
    !quantities.includes(quantity) ||
    !Array.isArray(visible) ||
    new Set(visible).size !== visible.length ||
    Array.from(visible).some((i) => !cells.includes(i))
  )
    throw Error('Choose a quantity and distinct offsets 0 through 8.')
  const parts = levels.map(dyadic),
    p = Math.min(0, ...parts.map((v) => v.power)),
    D = 1n << BigInt(-p)
  const units = parts.map((v) => v.m << BigInt(v.power - p))
  function evaluate(mask: number) {
    const [a, b, c, d, e, f, g, h, i] = units.map((v, j) => (mask & (1 << j) ? v : 0n))
    switch (quantity) {
      case 'trace':
        return fraction(a + e + i, D)
      case 'determinant':
        return fraction(a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g), D ** 3n)
      case 'symmetric':
        return String(b === d && c === g && f === h)
      case 'norm2':
        return fraction(
          a * a + b * b + c * c + d * d + e * e + f * f + g * g + h * h + i * i,
          D ** 2n,
        )
      case 'area2':
        return fraction(
          (a * e - b * d) ** 2n + (a * f - c * d) ** 2n + (b * f - c * e) ** 2n,
          D ** 4n,
        )
    }
  }
  const answers = masks.map(evaluate)
  const seen = visible.reduce((m, j) => m | (1 << j), 0)
  const actual = values.reduce((m, x, j) => (x ? m | (1 << j) : m), 0)
  return { answers, seen, actual, levels, costs }
}
export function reconstruct(input: Experiment) {
  const { answers, seen, actual, levels, costs } = observationFamily(input)
  const remaining = masks.filter((m) => !((m ^ actual) & seen))
  const distinct = new Set(remaining.map((m) => answers[m]))
  const local = new Uint8Array(512),
    global = new Uint8Array(512)
  // On a product domain every essential coordinate has a one-bit witness.
  for (const j of cells)
    if (masks.some((m) => answers[m] !== answers[m ^ (1 << j)])) global[1 << j] = 1
  for (const m of remaining) if (answers[m] !== answers[actual]) local[m ^ actual] = 1
  const cost = (m: number) => indices(m).reduce((s, i) => s + costs[i], 0)
  const first = remaining[0],
    second = remaining.find((m) => answers[m] !== answers[first])
  const witness =
    second === undefined
      ? []
      : [first, second].map((m) => ({
          values: levels.map((x, i) => (m & (1 << i) ? x : 0)),
          answer: answers[m],
        }))
  // Greedy, based only on surviving candidates. Separate as many
  // differently labelled pairs as possible per unit of read cost.
  let next: number | null = null,
    score = -1
  if (second !== undefined)
    for (const j of indices(511 ^ seen)) {
      // Cheap but irrelevant entries may also separate pairs by accident.
      if (!remaining.some((m) => answers[m] !== answers[m ^ (1 << j)])) continue
      const left = new Map<string, number>()
      for (const m of remaining)
        if (!(m & (1 << j))) left.set(answers[m], (left.get(answers[m]) ?? 0) + 1)
      let pairs = 0
      for (const m of remaining)
        if (m & (1 << j)) pairs += remaining.length / 2 - (left.get(answers[m]) ?? 0)
      if (pairs / costs[j] > score) {
        score = pairs / costs[j]
        next = j
      }
    }
  return {
    candidates: remaining.length,
    outcomes: distinct.size,
    answer: second === undefined ? answers[first] : null,
    witness,
    next,
    spent: cost(seen),
    fixed: bestMask(global, 511, cost),
    additional: bestMask(local, 511 ^ seen, cost),
  }
}
