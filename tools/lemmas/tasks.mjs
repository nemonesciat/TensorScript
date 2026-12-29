import { move, matrix } from '../../src/lemmaPlanning.ts'
export function generator(seed, stream) {
  let x = seed
  function rand(n) {
    x ^= x << 13
    x ^= x >>> 17
    x ^= x << 5
    return Math.floor(((x >>> 0) / 2 ** 32) * n)
  }
  for (let i = 0; i < 24; i++) rand(2)
  const bits = (n) => Array.from({ length: n }, () => (rand(2) ? 'L' : 'R')).join('')
  const theme = bits(5)
  const seen = new Set()
  function task(training) {
    for (;;) {
      const a = 1 + rand(120),
        block =
          training || stream === 'shared'
            ? theme
            : theme.replace(/[LR]/g, (t) => (t === 'L' ? 'R' : 'L'))
      const w = bits(rand(2)) + block + bits(rand(2))
      let b = a
      for (const t of w) b = move(b, matrix(t))
      const y = stream === 'uniform' ? rand(120) + 1 : b
      const key = 121 * a + y
      if (a !== y && !seen.has(key)) {
        seen.add(key)
        return [a, y]
      }
    }
  }
  return { task, rand }
}
