import { readFileSync } from 'node:fs'
import { generator } from '../lemmas/tasks.mjs'
import { move, matrix } from '../../src/lemmaPlanning.ts'
const K = JSON.parse(readFileSync(new URL('../lemmas/gram.json', import.meta.url)))
console.log('seed,policy,cap,hits,checks')
for (let seed = 301; seed <= 324; seed++) {
  const { rand } = generator(seed, 'uniform')
  function shuffle() {
    const a = Array.from({ length: 120 }, (_, i) => i)
    for (let i = 119; i; i--) {
      const j = rand(i + 1)
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }
  const ids = shuffle(),
    anchors = ids.slice(0, 24),
    p = shuffle()
  for (const [name, G] of [
    ['copy', K],
    ['transfer', K],
    ['shuffle', p.map((i) => p.map((j) => K[i][j]))],
    ['inverse', K],
  ]) {
    const counts = [1, 4, 16].map((cap) => ({ cap, hits: 0, checks: 0 }))
    for (const i of ids.slice(24))
      for (const op of ['L', 'R']) {
        const M = matrix(op)
        const a = anchors.reduce((a, b) => (G[i][a] >= G[i][b] ? a : b))
        const t = move(a + 1, M, true) - 1
        const score = G[i].map((x, j) => (name === 'copy' ? x : x + G[t][j] - G[a][j]))
        const order =
          name === 'inverse'
            ? [move(i + 1, M, true) - 1]
            : Array.from(score.keys()).sort((j, k) => score[k] - score[j] || j - k)
        for (const c of counts)
          for (const j of order.slice(0, c.cap)) {
            c.checks++
            if (move(j + 1, M) === i + 1) {
              c.hits++
              break
            }
          }
      }
    for (const c of counts) console.log([seed, name, c.cap, c.hits, c.checks].join(','))
  }
}
