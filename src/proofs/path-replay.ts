// The verifier has no dependency on the search implementation or its cost table.
export type PathProblem = { start: string; target: string; modulus: number }
export function problem(input: unknown): PathProblem {
  if (
    !input ||
    typeof input !== 'object' ||
    Object.keys(input).sort().join() !== 'modulus,start,target'
  )
    throw Error('Expected start, target and modulus')
  const { start, target, modulus } = input as PathProblem
  if (
    ![start, target].every(
      (w) => typeof w === 'string' && w.length > 0 && w.length <= 12 && !/[^AB]/.test(w),
    ) ||
    [...start].sort().join('') !== [...target].sort().join('')
  )
    throw Error('Expected permutations of 1 to 12 letters A and B')
  if (!Number.isSafeInteger(modulus) || modulus < 2 || modulus > 2147483647)
    throw Error('Expected integer modulus from 2 through 2147483647')
  return { start, target, modulus }
}

function collisions(word: string, m: number) {
  let a = 0,
    b = 0
  const at: number[] = []
  for (let i = 0; i < word.length - 1; i++) {
    if (word[i] === 'A') a++
    else b++
    if (2 ** a % m === 2 ** b % m) at.push(i + 1)
  }
  return at
}

// A lower bound follows by exhausting all shorter distances, or the entire
// component if the target is unreachable. This version generates edges
// by matching the two legal substrings, independently of the producer.
function distance(p: PathProblem, budget: number) {
  if (collisions(p.start, p.modulus).length > budget) return null
  const seen = new Set([p.start])
  let layer = [p.start]
  for (let d = 0; layer.length; d++) {
    if (layer.includes(p.target)) return d
    const next: string[] = []
    for (const word of layer)
      for (const hit of word.matchAll(/(?=(AB|BA))/g)) {
        const i = hit.index!
        const other = word.slice(0, i) + (hit[1] === 'AB' ? 'BA' : 'AB') + word.slice(i + 2)
        if (!seen.has(other) && collisions(other, p.modulus).length <= budget) {
          seen.add(other)
          next.push(other)
        }
      }
    layer = next
  }
  return null
}

export function replayPath(input: unknown, expected?: unknown) {
  if (
    !input ||
    typeof input !== 'object' ||
    Object.keys(input).sort().join() !== 'area,height,problem,schema,words'
  )
    throw Error('Invalid path certificate')
  const {
    schema,
    problem: raw,
    words,
    height,
    area,
  } = input as { schema: string; problem: unknown; words: string[]; height: number; area: number }
  if (schema !== 'tensorscript/adjacent-path/1') throw Error('Unsupported path schema')
  const p = problem(raw)
  if (expected !== undefined && JSON.stringify(problem(expected)) !== JSON.stringify(p))
    throw Error('Certificate does not match expected problem')
  if (
    !Array.isArray(words) ||
    words.length < 1 ||
    words.length > 924 ||
    words[0] !== p.start ||
    words.at(-1) !== p.target
  )
    throw Error('Invalid witness endpoints or length')
  const steps = words.map((word, n) => {
    if (typeof word !== 'string' || word.length !== p.start.length) throw Error('Invalid word')
    let swap: number | null = null
    if (n) {
      const prev = words[n - 1]
      const i = [...word].findIndex((c, j) => c !== prev[j])
      if (
        i < 0 ||
        word[i] !== prev[i + 1] ||
        word[i + 1] !== prev[i] ||
        word.slice(i + 2) !== prev.slice(i + 2)
      )
        throw Error('Expected an adjacent AB swap at step ' + n)
      swap = i + 1
    }
    return { word, swap, collisions: collisions(word, p.modulus) }
  })
  if (area !== steps.length - 1 || height !== Math.max(...steps.map((s) => s.collisions.length)))
    throw Error('False height or area')
  if (distance(p, height - 1) !== null || distance(p, height) !== area)
    throw Error('Valid walk but false minimum')
  return { verified: true, problem: p, height, area, steps }
}
