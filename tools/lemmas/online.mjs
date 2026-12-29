import { generator } from './tasks.mjs'
import { mine, prove, verifyLemma } from '../../src/lemmaPlanning.ts'
console.log('stream,seed,arm,lemma,hits,edges,cells,setup')
for (let seed = 101; seed <= 124; seed++)
  for (const stream of ['shared', 'shift', 'uniform']) {
    const { task } = generator(seed, stream)
    const tasks = Array.from({ length: 64 }, (_, i) => task(i < 8))
    for (const arm of ['plain', 'fixed', 'online', 'gate']) {
      let w = '',
        hits = 0,
        edges = 0,
        cells = 0,
        setup = 0
      const history = []
      for (const [i, [a, b]] of tasks.entries()) {
        if (i === 8) {
          if (arm === 'fixed') w = 'LR'
          if (history.length && ['online', 'gate'].includes(arm)) {
            const proposal = mine(history)
            cells = proposal.cells
            w = proposal.winner
            if (arm === 'gate' && (w.length < 3 || history.filter((p) => p.includes(w)).length < 3))
              w = ''
          }
          if (w) {
            verifyLemma(w)
            setup = w.length - 1
          }
        }
        const r = prove(a, b, Math.min(24, 1536 - edges - cells - setup), w)
        edges += r.cost
        if (r.proof) {
          hits++
          if (i < 8) history.push(r.proof.join(''))
        }
      }
      if (edges + cells + setup > 1536) throw Error('overspend')
      console.log([stream, seed, arm, w, hits, edges, cells, setup].join(','))
    }
  }
