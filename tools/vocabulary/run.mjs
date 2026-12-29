import { applyWord, certificate, evolve, solve, synthesize } from '../../src/vocabulary.ts'
import { finiteEvidence } from '../../src/proofs/finite.ts'
import { readFileSync } from 'node:fs'
const pool = synthesize()
const fresh = process.argv[2] === '--fresh'
if (process.argv[2] && !fresh) {
  const { history, query } = JSON.parse(readFileSync(process.argv[2], 'utf8'))
  const plan = evolve(history, pool),
    result = solve(plan.bank, query)
  const programs = result.word ? certificate(result.word, query) : []
  if (programs.some((s) => !finiteEvidence(s).passed)) throw Error('replay')
  console.log(JSON.stringify({ plan, result, programs }, null, 2))
} else {
  console.log('seed,regime,epoch,policy,bank,solved,spent,loss,setup,states,retired')
  for (let seed = fresh ? 101 : 1; seed <= (fresh ? 116 : 32); seed++)
    for (const regime of fresh
      ? ['long']
      : ['steady', 'blocks', 'alternating', 'outside', 'long']) {
      // Scatter consecutive seed labels before the first shuffle draw.
      let state = Math.imul(seed, 0x9e3779b9) >>> 0
      function random(n) {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0
        return Math.floor((state / 4294967296) * n)
      }
      const order = pool.slice()
      for (let i = order.length - 1; i > 0; i--) {
        const j = random(i + 1)
        ;[order[i], order[j]] = [order[j], order[i]]
      }
      const previous = {},
        archive = []
      let history = []
      for (let epoch = 0; epoch <= 8; epoch++) {
        const group =
          regime === 'blocks' || regime === 'long'
            ? Math.floor(epoch / 3) % 2
            : regime === 'alternating'
              ? epoch % 2
              : 0
        const batch = Array.from({ length: fresh ? 4096 : regime === 'long' ? 1024 : 64 }, () => {
          const u = random(100),
            w = order[group * 3 + (u < 50 ? 0 : u < 80 ? 1 : u < 95 ? 2 : 3 + random(6))]
          const input = Array.from({ length: 25 }, () => random(5))
          const target =
            regime === 'outside' && epoch > 0 ? input.map((z) => (z + 1) % 5) : applyWord(w, input)
          return { input, target }
        })
        if (epoch) {
          for (const policy of ['atoms', 'fixed', 'frozen', 'greedy', 'rolling', 'four']) {
            const prior = previous[policy] || []
            const plan =
              policy === 'atoms' || policy === 'fixed' || (policy === 'frozen' && epoch > 1)
                ? {
                    bank:
                      policy === 'atoms'
                        ? pool.slice(0, 3)
                        : policy === 'fixed'
                          ? pool.slice(3, 6)
                          : prior,
                    states: 0,
                    calibration: 0,
                  }
                : evolve(history.slice(0, policy === 'four' ? 4 : 64), pool, policy === 'greedy')
            const { bank, states, calibration } = plan
            let solved = 0,
              spent = 0,
              loss = 0
            for (const p of batch) {
              const r = solve(bank, p)
              spent += r.spent
              loss += r.word ? r.spent : 6
              if (r.word) {
                solved++
                if (policy === 'rolling' || policy === 'four') archive.push([r.word, p])
              }
            }
            const setup = calibration + (epoch === 1 && policy !== 'atoms' ? 105 : 0)
            console.log(
              [
                seed,
                regime,
                epoch,
                policy,
                bank.join('.'),
                solved,
                spent,
                loss,
                setup,
                states,
                prior.filter((w) => !bank.includes(w)).length,
              ].join(','),
            )
            previous[policy] = bank
          }
        }
        history = batch
      }
      // Out-of-band validation after all decisions, independent Horner-style integer lifts.
      for (const [word, p] of archive)
        for (let i = 0; i < 25; i++) {
          let t = p.input[i]
          for (const c of word)
            t = c === 'M' ? t * (i % 5) : c === 'A' ? t + Math.trunc(i / 5) : t ** 2
          if (t % 5 !== p.target[i]) throw Error('archive')
        }
    }
}
