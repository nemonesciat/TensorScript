import { compile, evaluate } from './core.ts'

// Order four, fixed labels, row-major inputs. No implicit relabeling.
const digits = [0, 1, 2, 3]
function enumerate(t: number[], out: number[][]) {
  const i = t.length
  if (i === 16) {
    out.push(t)
    return
  }
  for (const a of digits) {
    if (t.slice(i - (i % 4)).includes(a) || t.some((x, j) => j % 4 === i % 4 && x === a)) continue
    enumerate([...t, a], out)
  }
}
function products(t: number[]) {
  const f = (a: number, b: number) => t[4 * a + b]
  const left: number[] = [],
    right: number[] = []
  for (const x of digits)
    for (const y of digits)
      for (const z of digits) {
        left.push(f(f(x, y), z))
        right.push(f(x, f(y, z)))
      }
  return { left, right, associative: left.every((v, i) => v === right[i]) }
}
const all: number[][] = []
enumerate([], all)
const groups = all.filter((t) => products(t).associative)
function emit(t: number[]) {
  const data = digits.flatMap((k) => t.map((x) => Number(x === k)))
  const source =
    [
      'space V = 4',
      'Law : [V V* V*] = tensor(' + data.join(',') + ')',
      'Lhs = Law[^o,_m,_k] Law[^m,_i,_j] -> ^o,_i,_j,_k',
      'Rhs = Law[^o,_i,_m] Law[^m,_j,_k] -> ^o,_i,_j,_k',
    ].join('\n') + '\n'
  const v = evaluate(compile(source)).values
  const p = products(t)
  for (const [key, row] of [
    ['Lhs', p.left],
    ['Rhs', p.right],
  ] as const) {
    if (
      v[key].length !== 256 ||
      v[key].some((x, i) => Number(x) !== Number(row[i % 64] === Math.floor(i / 64)))
    )
      throw Error('Tensor replay failed')
  }
  return { source, associative: p.associative, verifiedProducts: 128 }
}
function row(i: number, v: number) {
  return [Math.floor(i / 4), i % 4, v]
}
function smallest(t: number[], family: number[][], indices: number[]) {
  const start = family.filter((x) => x !== t)
  let tested = 0
  function visit(
    left: number,
    i: number,
    rest: number[][],
    prefix: number[],
  ): number[] | undefined {
    if (left === 0) {
      tested++
      return rest.length === 0 ? prefix : undefined
    }
    for (let j = i; j <= indices.length - left; j++) {
      const k = indices[j]
      const answer = visit(
        left - 1,
        j + 1,
        rest.filter((a) => a[k] === t[k]),
        [...prefix, k],
      )
      if (answer) return answer
    }
  }
  for (let k = 0; k <= indices.length; k++) {
    const ans = visit(k, 0, start, [])
    if (ans)
      return { clues: ans.map((i) => row(i, t[i])), tested, scope: 'minimum among supplied cells' }
  }
  throw Error('No seed for unique table')
}
// For a unique reference, design checks against the entire Latin family.
function panels(t: number[]) {
  const blocks: number[][] = []
  for (const [r, count] of [
    [2, 8],
    [3, 12],
  ]) {
    function visit(start: number, p: number[]): boolean {
      if (p.length === count) {
        return all.every((a) => a === t || p.reduce((n, i) => n + Number(a[i] !== t[i]), 0) >= r)
      }
      for (let i = start; i <= 16 - (count - p.length); i++) {
        p.push(i)
        if (visit(i + 1, p)) return true
        p.pop()
      }
      return false
    }
    const p: number[] = []
    if (!visit(0, p)) throw Error('Missing Latin panel')
    blocks.push(p)
  }
  return { against: 'latin4', distance2: blocks[0], distance3: blocks[1] }
}
export function compileSeed(input: unknown) {
  if (
    !input ||
    typeof input !== 'object' ||
    Array.isArray(input) ||
    Object.keys(input).some((k) => !['family', 'clues', 'candidate'].includes(k))
  )
    throw Error('Expected family, clues and optional candidate')
  const { family, clues, candidate } = input as Record<string, unknown>
  if (family !== 'latin4' && family !== 'group4') throw Error('Expected latin4 or group4')
  if (!Array.isArray(clues) || clues.length > 16) throw Error('Expected up to 16 clues')
  const cells = new Map<number, number>()
  for (const c of clues) {
    if (!Array.isArray(c) || c.length !== 3 || Array.from(c).some((x) => !digits.includes(x)))
      throw Error('Expected [row,column,value] in 0..3')
    const k = 4 * c[0] + c[1]
    if (cells.has(k)) throw Error('Duplicate coordinate')
    cells.set(k, c[2])
  }
  const lib = family === 'latin4' ? all : groups
  const keys = [...cells.keys()].sort((a, b) => a - b)
  const match = (t: number[]) => keys.every((i) => t[i] === cells.get(i))
  const alive = lib.filter(match)
  let audit
  if (candidate !== undefined) {
    if (
      !Array.isArray(candidate) ||
      candidate.length !== 16 ||
      Array.from(candidate).some((x) => !digits.includes(x))
    )
      throw Error('Expected 16 candidate digits')
    const legal = lib.some((a) => a.every((x, i) => candidate[i] === x))
    audit = {
      legal,
      agrees: match(candidate),
      conflicts: keys
        .filter((i) => candidate[i] !== cells.get(i))
        .map((i) => row(i, cells.get(i)!)),
    }
  }
  const forced: number[][] = []
  const base = { family, total: lib.length, survivors: alive.length, forced, audit }
  if (!alive.length) return { ...base, status: 'inconsistent' }
  let query = -1,
    worst = Infinity
  for (let i = 0; i < 16; i++) {
    const bins = [0, 0, 0, 0]
    for (const a of alive) bins[a[i]]++
    const size = Math.max(...bins)
    if (size === alive.length) forced.push(row(i, alive[0][i]))
    else if (size < worst) {
      worst = size
      query = i
    }
  }
  if (query >= 0)
    return {
      ...base,
      status: 'ambiguous',
      next: row(query, 0).slice(0, 2),
      worst,
      witnesses: [alive[0], alive.find((a) => a[query] !== alive[0][query])],
    }
  const t = alive[0]
  const seed = smallest(t, lib, keys)
  return { ...base, status: 'unique', table: t, seed, panels: panels(t), ...emit(t) }
}
