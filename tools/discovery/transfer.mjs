// Follow-up after inspecting run.mjs. The 2333 plan is fixed before these new seeds.
import { discover, uniform } from '../../src/discoveryGuard.ts'
import { performance } from 'node:perf_hooks'
const policies = {
  potential: uniform('potential'),
  hybrid: ['packing', 'potential', 'potential', 'potential'],
}
console.log('seed,batch,arm,cells,full,work,us')
for (let seed = 301; seed <= 316; seed++) {
  let x = seed
  function draw(n) {
    x ^= x << 13
    x ^= x >>> 17
    x ^= x << 5
    return Math.floor(((x >>> 0) / 2 ** 32) * n)
  }
  for (let i = 0; i < 20; i++) draw(2)
  for (let b = 0; b < 16; b++) {
    const history = Array.from({ length: 8 }, () =>
      Array.from({ length: 4 + draw(13) }, () => (draw(2) ? 'L' : 'R')).join(''),
    )
    const ref = discover(history, uniform('exact'))
    const arms = Object.keys(policies)
    if ((seed + b) % 2) arms.reverse()
    const ledger = {}
    for (const arm of arms) {
      const start = performance.now()
      const r = discover(history, policies[arm])
      const us = Math.round((performance.now() - start) * 1000)
      if (JSON.stringify([r.gains, r.bank]) !== JSON.stringify([ref.gains, ref.bank]))
        throw Error('drift')
      ledger[arm] = r
      console.log([seed, b, arm, r.cells, r.full, r.work, us].join(','))
    }
    if (ledger.hybrid.full !== ledger.potential.full || ledger.hybrid.work > ledger.potential.work)
      throw Error('dominance')
  }
}
