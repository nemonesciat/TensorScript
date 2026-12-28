import { binaryPolicy } from './binary-policy.ts'

export type SeamExperiment = {
  seams: { edge: string; sign: number; cost: number }[]
  visible: string[]
  goal: 'detect' | 'reconstruct'
}

export function geometricObserver(input: SeamExperiment) {
  const { seams, visible, goal } = input
  if (
    !Array.isArray(seams) ||
    !seams.length ||
    seams.length > 9 ||
    !Array.isArray(visible) ||
    !['detect', 'reconstruct'].includes(goal)
  )
    throw Error('Use 1–9 seams, a visible list and detect or reconstruct.')
  for (const s of seams)
    if (
      !s ||
      typeof s.edge !== 'string' ||
      !/^[A-Z]{2}$/.test(s.edge) ||
      s.edge[0] >= s.edge[1] ||
      ![1, -1].includes(s.sign) ||
      !Number.isInteger(s.cost) ||
      s.cost < 1 ||
      s.cost > 1000
    )
      throw Error('Use ordered patch pairs AB, signs ±1 and integer prices 1–1000.')
  const edges = seams.map((s) => s.edge)
  if (
    new Set(edges).size !== edges.length ||
    new Set(visible).size !== visible.length ||
    Array.from(visible).some((e) => !edges.includes(e))
  )
    throw Error('Use distinct seams and distinct known reads.')
  const patches = [...new Set(edges.join(''))].sort()
  const reachable = new Set([patches[0]])
  for (const _ of patches)
    for (const [a, b] of edges)
      if (reachable.has(a) || reachable.has(b)) {
        reachable.add(a)
        reachable.add(b)
      }
  if (reachable.size !== patches.length) throw Error('Connect all patches to the first patch.')
  const masks = Array.from({ length: 1 << edges.length }, (_, i) => i)
  const names = (m: number) => edges.filter((_, i) => m & (1 << i))
  const price = (m: number) => seams.reduce((t, s, i) => t + (m & (1 << i) ? s.cost : 0), 0)
  const seen = visible.reduce((m, e) => m | (1 << edges.indexOf(e)), 0)
  const actual = seams.reduce((m, s, i) => (s.sign < 0 ? m | (1 << i) : m), 0)
  const signs = (m: number) => edges.map((_, i) => (m & (1 << i) ? -1 : 1))
  // Each seed-normalized assignment determines exactly one transition pattern.
  // On a connected graph different assignments give different patterns.
  const valid = new Map<number, number[]>()
  for (let m = 0; m < 2 ** (patches.length - 1); m++) {
    const x = patches.map((_, i) => (i && m & (1 << (i - 1)) ? -1 : 1))
    const bits = edges.reduce(
      (k, [a, b], i) => (x[patches.indexOf(a)] !== x[patches.indexOf(b)] ? k | (1 << i) : k),
      0,
    )
    valid.set(bits, x)
  }
  const compatible = masks.filter((m) => !((m ^ actual) & seen)),
    good = compatible.filter((m) => valid.has(m))
  const status =
    good.length === 0 ? 'obstructed' : good.length === compatible.length ? 'extends' : 'unknown'
  const section = good.length === 1 && status === 'extends' ? valid.get(good[0])! : null
  const labels = masks.map((m) =>
    !valid.has(m) ? 'blocked' : goal === 'detect' ? 'yes' : String(m),
  )
  const { solve, fixed } = binaryPolicy(
    labels,
    seams.map((s) => s.cost),
  )
  const profile = (k: number) => {
    const p = solve(k, actual & k)
    return {
      mean: p.mean,
      worst: p.worst,
      nextMean: edges[p.meanCell] ?? null,
      nextWorst: edges[p.worstCell] ?? null,
    }
  }
  const alternatives = masks.filter((m) => labels[m] !== labels[actual])
  function cheapest(base: number, allowed: number) {
    let best = allowed
    for (const m of masks)
      if (
        !(m & ~allowed) &&
        price(m) < price(best) &&
        alternatives.every((k) => ((k ^ actual) & (m | base)) !== 0)
      )
        best = m
    return { edges: names(best), cost: price(best) }
  }
  // With positive costs a minimum inconsistent subset is a single negative cycle.
  const cycle: string[] = []
  if (status === 'obstructed') {
    const pending = cheapest(0, seen).edges
    cycle.push(pending[0][0])
    while (pending.length) {
      const a = cycle[cycle.length - 1],
        i = pending.findIndex((e) => e.includes(a))
      if (i < 0) throw Error('Disconnected cycle witness.')
      const e = pending.splice(i, 1)[0]
      cycle.push(e[0] === a ? e[1] : e[0])
    }
  }
  const other = compatible.find((m) => labels[m] !== labels[compatible[0]])
  const witnesses =
    other === undefined
      ? []
      : [compatible[0], other].map((m) => ({ signs: signs(m), section: valid.get(m) ?? null }))
  const source = [
    ...patches.map((p) => 'patch ' + p + ' = 1'),
    ...seams.map((s) => 'seam ' + s.edge + ' = ' + s.sign + ' | 1'),
    'seed ' + patches[0] + ' = 1',
  ].join('\n')
  return {
    patches,
    status,
    section,
    cycle,
    witnesses,
    compatible: compatible.length,
    extensions: good.length,
    spent: price(seen),
    fixed: {
      edges: fixed.map((i) => edges[i]),
      cost: fixed.reduce((t, i) => t + seams[i].cost, 0),
    },
    initial: profile(0),
    remaining: profile(seen),
    hindsight: cheapest(seen, (masks.length - 1) ^ seen),
    source,
  }
}
