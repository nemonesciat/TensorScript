import { problem } from './path-replay.ts'

export function searchPath(input: unknown) {
  const p = problem(input)
  function cost(word: string) {
    let x = 1,
      y = 1,
      total = 0
    for (const c of word.slice(0, -1)) {
      if (c === 'A') x = (2 * x) % p.modulus
      else y = (2 * y) % p.modulus
      if (x === y) total++
    }
    return total
  }
  for (let height = 0; height < p.start.length; height++) {
    if (cost(p.start) > height) continue
    const queue = [p.start],
      parent = new Map<string, string>([[p.start, '']])
    for (const w of queue) {
      if (w === p.target) {
        const words: string[] = []
        for (let k = w; k; k = parent.get(k)!) words.push(k)
        return {
          schema: 'tensorscript/adjacent-path/1',
          problem: p,
          words: words.reverse(),
          height,
          area: words.length - 1,
        }
      }
      for (let i = 0; i + 1 < w.length; i++) {
        if (w[i] === w[i + 1]) continue
        const next = w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2)
        if (!parent.has(next) && cost(next) <= height) {
          parent.set(next, w)
          queue.push(next)
        }
      }
    }
  }
  throw Error('Unreachable permutation')
}
