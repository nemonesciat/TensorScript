import { generator } from '../lemmas/tasks.mjs'
import { prove, move, matrix } from '../../src/lemmaPlanning.ts'
import { discover, geometry, lengthOf } from '../../src/discoveryGeometry.ts'
const cache = new Map()
console.log(
  'seed,stream,policy,first,second,recursive,cells,setup,read,retired,hits,edges,total,geo,near,diameter,firstGeo,secondGeo,raw,packed,firstOnly,secondOnly,uses,unasked',
)
for (let seed = 301; seed <= 324; seed++) {
  const { rand } = generator(seed, 'shared')
  const bits = (n) => Array.from({ length: n }, () => (rand(2) ? 'L' : 'R')).join('')
  const core = bits(5)
  const history = Array.from({ length: 8 }, () => bits(rand(2)) + core + bits(rand(2)))
  const read = history.join('').length
  const policies = ['plain', 'single', 'flat', 'recursive', 'wide', 'joint', 'retire'].map((p) => [
    p,
    discover(history, p),
  ])
  for (const stream of ['shared', 'shift', 'uniform']) {
    const seen = new Set(),
      tasks = []
    while (tasks.length < 256) {
      const x = rand(120) + 1,
        w =
          bits(rand(2)) +
          (stream === 'shared' ? core : core.replace(/[LR]/g, (t) => (t === 'L' ? 'R' : 'L'))) +
          bits(rand(2))
      const y =
        stream === 'uniform' ? rand(120) + 1 : [...w].reduce((s, t) => move(s, matrix(t)), x)
      if (x === y || seen.has(x * 121 + y)) continue
      seen.add(x * 121 + y)
      tasks.push([x, y, prove(x, y, 480, '', false).proof.join('')])
    }
    const geo = (lib) => {
      const key = lib.join('-')
      if (!cache.has(key)) cache.set(key, geometry(lib))
      return cache.get(key)
    }
    for (const [policy, { lib, cells, setup, recursive }] of policies) {
      const { sum, near, diameter } = geo(lib)
      const a = lib.slice(0, 1),
        b = lib.slice(1)
      let hits = 0,
        edges = 0,
        raw = 0,
        packed = 0,
        one = 0,
        two = 0,
        uses = 0,
        unasked = 0,
        retired = 0
      const base = cells + setup + read
      for (const [i, [x, y, p]] of tasks.entries()) {
        if (policy === 'retire' && i === 16 && hits < 13) retired = 1
        const cap = Math.min(24, 6144 - base - edges)
        unasked += +(cap === 0)
        const r = prove(x, y, cap, retired ? [] : lib.slice().reverse())
        edges += r.cost
        if (r.proof) {
          hits++
          uses += +(!!b.length && r.proof.includes(b[0]))
        }
        raw += p.length
        packed += lengthOf(p, lib)
        one += lengthOf(p, a)
        two += lengthOf(p, b)
      }
      if (base + edges > 6144) throw Error('budget')
      console.log(
        [
          seed,
          stream,
          policy,
          a[0] ?? '',
          b[0] ?? '',
          +recursive,
          cells,
          setup,
          read,
          retired,
          hits,
          edges,
          base + edges,
          sum,
          near,
          diameter,
          geo(a).sum,
          geo(b).sum,
          raw,
          packed,
          one,
          two,
          uses,
          unasked,
        ].join(','),
      )
    }
  }
}
