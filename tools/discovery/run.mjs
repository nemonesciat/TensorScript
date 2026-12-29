import { discover, uniform, specialize, methods, leanBank } from '../../src/discoveryGuard.ts'
import { emit, invent } from '../../src/recursiveVocabulary.ts'
import { finiteEvidence } from '../../src/proofs/finite.ts'
import { readFileSync } from 'node:fs'
if (process.argv[2]) {
  const { history, word } = JSON.parse(readFileSync(process.argv[2], 'utf8'))
  const calibration = discover(history, uniform('exact'), true)
  const policy = specialize([calibration])
  const run = discover(history, policy)
  const { source } = emit(word, run.bank)
  if (!finiteEvidence(source).passed) throw Error('replay failed')
  if (process.argv[3] === '--lean') process.stdout.write(leanBank(run.bank))
  else console.log(JSON.stringify({ policy, trace: run.trace, bank: run.bank, source }, null, 2))
} else {
  const arms = [...methods, 'adaptive']
  console.log('regime,seed,batch,arm,policy,cells,full,work,shadow,selection,us,bank')
  for (const arm of arms)
    for (let j = 0; j < 8; j++)
      discover(
        ['LR'.repeat(8), 'LLRR'.repeat(4)],
        uniform(arm === 'adaptive' ? 'exact' : arm),
        arm === 'adaptive',
      )
  for (const regime of ['repeat', 'mixed', 'noise', 'shift'])
    for (let seed = 101; seed <= 116; seed++) {
      let x = seed
      function rand(n) {
        x ^= x << 13
        x ^= x >>> 17
        x ^= x << 5
        return Math.floor(((x >>> 0) / 2 ** 32) * n)
      }
      const bits = (n) => Array.from({ length: n }, () => (rand(2) ? 'L' : 'R')).join('')
      bits(25)
      const examples = []
      let learned = uniform('exact')
      for (let b = 0; b < 16; b++) {
        const mode = regime === 'shift' ? (b < 2 ? 'repeat' : 'noise') : regime
        const motif = bits(1 + rand(4))
        const history = Array.from({ length: 8 }, () =>
          mode === 'repeat'
            ? motif.repeat(16).slice(0, 16)
            : mode === 'noise'
              ? bits(16)
              : bits(2) + motif.repeat(12).slice(0, 12) + bits(2),
        )
        const records = {}
        const offset = (seed + b) % arms.length
        for (const arm of arms.slice(offset).concat(arms.slice(0, offset))) {
          const start = performance.now()
          const policy = arm === 'adaptive' ? learned : uniform(arm)
          const training = arm === 'adaptive' && b < 2
          const r = discover(history, policy, training)
          if (training) {
            examples.push(r)
            if (b === 1) learned = specialize(examples)
          }
          const us = Math.round(1000 * (performance.now() - start))
          const selection = training && b === 1 ? 32 : 0
          if (r.cells > 432 || r.work + r.shadow + selection > 103712)
            throw Error('budget exceeded')
          records[arm] = r
          console.log(
            [
              regime,
              seed,
              b,
              arm,
              policy.map((m) => methods.indexOf(m)).join(''),
              r.cells,
              r.full,
              r.work,
              r.shadow,
              selection,
              us,
              r.trace.map((t) => t.word).join('.'),
            ].join(','),
          )
        }
        const original = invent(history)
        const ref = records.exact
        if (JSON.stringify(original.bank) !== JSON.stringify(ref.bank))
          throw Error('baseline mismatch')
        for (const r of Object.values(records)) {
          if (JSON.stringify([r.gains, r.bank]) !== JSON.stringify([ref.gains, ref.bank]))
            throw Error('semantic regression')
        }
        // Out of timed region. Replay one fresh word under the agreed snapshot.
        if (!finiteEvidence(emit(bits(16), ref.bank).source).passed) throw Error('bad certificate')
      }
    }
}
