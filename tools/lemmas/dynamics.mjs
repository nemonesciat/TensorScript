import { generator } from './tasks.mjs'
import { move, matrix } from '../../src/lemmaPlanning.ts'
import { readFileSync } from 'node:fs'
const K = JSON.parse(readFileSync(new URL('./gram.json', import.meta.url)))
console.log('seed,back,arm,depth,hits,rankSum')
for (let seed = 101; seed <= 124; seed++) {
  const { rand } = generator(seed, 'uniform')
  const shuffle = () => {
    const a = Array.from({ length: 120 }, (_, i) => i)
    for (let i = 119; i; i--) {
      const j = rand(i + 1)
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }
  const states = shuffle(),
    anchors = states.slice(0, 24),
    p = shuffle()
  const paths = states
    .slice(24)
    .map((i) => [i, Array.from({ length: 3 }, () => matrix(rand(2) ? 'L' : 'R'))])
  for (const back of [0, 1]) {
    for (const [arm, G] of [
      ['copy', K],
      ['latent', K],
      ['shuffle', p.map((i) => p.map((j) => K[i][j]))],
    ]) {
      const hits = [0, 0, 0],
        rank = [0, 0, 0]
      for (const [s, actions] of paths) {
        let gold = s,
          v = G[s].slice()
        for (const [d, M] of actions.entries()) {
          const a = anchors.reduce((i, j) => (v[i] >= v[j] ? i : j))
          const t = move(a + 1, M, !!back) - 1
          if (arm !== 'copy') v = v.map((x, j) => x + G[t][j] - G[a][j])
          gold = move(gold + 1, M, !!back) - 1
          const n = 1 + v.filter((x, j) => x > v[gold] || (x === v[gold] && j < gold)).length
          hits[d] += +(n === 1)
          rank[d] += n
        }
      }
      hits.forEach((h, d) => console.log([seed, back, arm, d + 1, h, rank[d]].join(',')))
    }
  }
}
