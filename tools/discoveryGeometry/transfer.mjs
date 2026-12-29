import { generator } from '../lemmas/tasks.mjs'
import { discover, proposals, lengthOf } from '../../src/discoveryGeometry.ts'
import { verifyLemma } from '../../src/lemmaPlanning.ts'
import { scores } from '../../src/recursiveVocabulary.ts'
console.log('seed,stream,policy,parent,child,target,hit,slots,scored,spent,packed,raw')
for (let seed = 501; seed <= 596; seed++) {
  const { rand } = generator(seed, 'shared')
  const bits = (n) => Array.from({ length: n }, () => (rand(2) ? 'L' : 'R')).join('')
  const examples = (w, n) => Array.from({ length: n }, () => bits(2) + w + bits(2))
  const core = bits(3),
    old = examples(core, 8)
  const {
    lib: [parent],
    cells,
    setup,
  } = discover(old, 'single')
  if (!parent) throw Error('no parent')
  const extension = bits(2)
  for (const stream of ['related', 'independent']) {
    const target = stream === 'related' ? core + extension : bits(5)
    const archive = examples(target, 8),
      test = examples(target, 64)
    const rec = proposals(['L', 'R', parent], 3).filter((w) => w !== parent)
    const all = proposals(['L', 'R'], 6).filter((w) => w !== parent)
    const seen = new Map()
    for (const p of archive)
      for (let i = 0; i < p.length; i++)
        for (let j = i + 2; j <= p.length && j <= i + 6; j++) {
          const w = p.slice(i, j)
          if (w !== parent) seen.set(w, (seen.get(w) || 0) + 1)
        }
    const freq = [...seen.keys()].sort((a, b) => seen.get(b) - seen.get(a) || a.localeCompare(b))
    for (let i = all.length - 1; i; i--) {
      const j = rand(i + 1)
      ;[all[i], all[j]] = [all[j], all[i]]
    }
    for (const [policy, words] of [
      ['recursive', rec],
      ['short', proposals(['L', 'R'], 3).filter((w) => w !== parent)],
      ['random', all],
      ['frequent', freq],
    ]) {
      const pool = ['', ...words.slice(0, rec.length)]
      const rows = pool.map((w) =>
        archive.map((p) => p.length - lengthOf(p, w ? [parent, w] : [parent])),
      )
      const val = scores(rows).map((n, i) => n - Math.max(0, lengthOf(pool[i], [parent]) - 1))
      const w = pool[val.indexOf(Math.max(...val))]
      if (w) verifyLemma(w)
      const charge = Math.max(0, lengthOf(w, [parent]) - 1)
      const spent =
        old.join('').length + archive.join('').length + cells + setup + rows.length * 8 + charge
      if (spent > 600) throw Error('overspend')
      const packed = test.reduce(
        (n, p) => n + lengthOf(p, w ? [parent, w] : [parent]),
        setup + charge,
      )
      console.log(
        [
          seed,
          stream,
          policy,
          parent,
          w,
          target,
          +(w === target),
          rec.length + 1,
          rows.length,
          spent,
          packed,
          test.join('').length,
        ].join(','),
      )
    }
  }
}
