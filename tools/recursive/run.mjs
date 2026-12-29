import { invent, parse, expand, emit } from '../../src/recursiveVocabulary.ts'
import { finiteEvidence } from '../../src/proofs/finite.ts'
import { readFileSync } from 'node:fs'
function audit(w, bank) {
  const { source, tokens, d } = emit(w, bank),
    names = expand(bank)
  if (tokens.map((i) => names[i]).join('') !== w || tokens.length !== d[0] || d[w.length] !== 0)
    throw Error('parse')
  for (let i = 0; i < w.length; i++)
    for (const u of names)
      if (w.startsWith(u, i) && d[i] > 1 + d[i + u.length]) throw Error('potential')
  if (!finiteEvidence(source).passed) throw Error('replay')
  return source
}
const fresh = process.argv[2] === '--fresh'
if (process.argv[2] && !fresh) {
  const { history, word } = JSON.parse(readFileSync(process.argv[2], 'utf8'))
  const plan = invent(history)
  console.log(
    JSON.stringify({ ...plan, ...parse(word, plan.bank), source: audit(word, plan.bank) }, null, 2),
  )
} else {
  console.log('seed,stream,round,policy,words,scoring_cells,forecast_parses,setup,products,within8')
  for (let seed = fresh ? 101 : 1; seed <= (fresh ? 116 : 16); seed++)
    for (const stream of ['stable', 'switch', 'alternating', 'noise']) {
      let x = seed
      function random(n) {
        x ^= x << 13
        x ^= x >>> 17
        x ^= x << 5
        return Math.floor(((x >>> 0) / 2 ** 32) * n)
      }
      for (let i = 0; i < 15; i++) random(2)
      const bit = () => (random(2) ? 'L' : 'R')
      const motif = Array.from({ length: fresh ? 3 : 4 }, bit).join('')
      const seen = new Set()
      let active,
        misses = 0,
        refresh = true
      const opposite = motif
        .split('')
        .map((c) => (c === 'L' ? 'R' : 'L'))
        .join('')
      const plans = [],
        last = {},
        penalty = [0, 0]
      for (let round = 0; round <= 8; round++) {
        const theme =
          (stream === 'alternating' && round % 2 === 1) || (stream === 'switch' && round >= 4)
            ? opposite
            : motif
        const batch = Array.from({ length: 8 }, () => {
          for (;;) {
            const raw = Array.from({ length: 16 }, bit)
            if (stream !== 'noise') raw.splice(fresh ? 3 : 2, 3 * motif.length, ...theme.repeat(3))
            const word = raw.join('')
            if (!fresh || !seen.has(word)) {
              seen.add(word)
              return word
            }
          }
        })
        if (round) {
          const recent = plans.at(-1),
            lag = plans.at(-2) ?? recent
          for (const policy of [
            'raw',
            'fixed',
            'pairs',
            'frozen',
            'direct',
            'recent',
            'lag',
            'forecast',
            ...(fresh ? ['gate'] : []),
          ]) {
            if (policy === 'gate' && refresh) active = recent
            const chosen =
              policy === 'gate' && misses < 2
                ? active
                : policy === 'fixed' || policy === 'gate'
                  ? { bank: [0, 1, 2, 3].map((i) => ({ left: i >> 1, right: i % 2 })), cells: 0 }
                  : policy === 'raw'
                    ? { bank: [], cells: 0 }
                    : policy === 'pairs'
                      ? recent.pairs
                      : policy === 'frozen'
                        ? plans[0]
                        : policy === 'lag' || (policy === 'forecast' && penalty[1] < penalty[0])
                          ? lag
                          : recent
            const bank = chosen.bank,
              names = expand(bank).slice(2)
            const key = JSON.stringify(bank)
            const setup =
              last[policy] === key
                ? 0
                : policy === 'direct'
                  ? names.reduce((a, w) => a + w.length - 1, 0)
                  : bank.length
            last[policy] = key
            const cells =
              (policy === 'gate' && !refresh) || (policy === 'frozen' && round > 1)
                ? 0
                : policy === 'lag' && round === 2
                  ? 0
                  : policy === 'forecast'
                    ? recent.cells
                    : chosen.cells
            let products = 0,
              within = 0
            for (const w of batch) {
              const cost = parse(w, bank).tokens.length - 1
              products += cost
              if (cost <= 8) within++
              // Direct has the same word semantics. Its independent construction is priced analytically.
              if (policy !== 'direct') audit(w, bank)
            }
            if (products + setup > 146 || cells > 432) throw Error('cap')
            if (policy === 'gate') {
              if (products > 48) misses++
              refresh = products > 48 && misses < 2
            }
            console.log(
              [
                seed,
                stream,
                round,
                policy,
                names.join('.'),
                cells,
                policy === 'forecast' && round > 2 ? 16 : 0,
                setup,
                products,
                within,
              ].join(','),
            )
          }
          if (round >= 2)
            for (const [j, plan] of [recent, lag].entries())
              penalty[j] += batch.reduce((n, w) => n + parse(w, plan.bank).tokens.length - 1, 0)
        }
        if (round < 8) plans.push({ ...invent(batch), pairs: invent(batch, true) })
      }
    }
}
