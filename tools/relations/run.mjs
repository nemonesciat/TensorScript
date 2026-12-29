import {
  discoverRelations,
  reduce,
  deletions,
  orders,
  replay,
} from '../../src/relationDiscovery.ts'
import assert from 'node:assert/strict'
const letters = 'ABCDE'
function unit(n, ij) {
  return Array.from({ length: n * n }, (_, i) => +(i === ij))
}
function row(words, n, inputs, col) {
  return words.map((w) => {
    let v = Array.from({ length: n }, (_, i) => +(i === 0))
    for (const k of w) {
      const t = Array(n).fill(0)
      for (let i = 0; i < n; i++)
        if (v[i]) for (let j = 0; j < n; j++) t[j] += v[i] * inputs[k][n * i + j]
      v = t.map((a) => a % 101)
    }
    return v[col]
  })
}
// One product ordering survives: loop, advance, loop, advance...
function path(words, n, order, removed) {
  const inputs = {}
  if (removed) inputs[removed] = Array.from({ length: n * n }, (_, i) => +(i % (n + 1) === 0))
  for (let i = 0; i < order.length; i++)
    inputs[order[i]] = unit(n, Math.floor(i / 2) * n + Math.ceil(i / 2))
  return row(words, n, inputs, Math.floor(order.length / 2))
}
function designed(s) {
  const words = orders(s),
    n = Math.floor(s.length / 2) + 1
  const tests = [...s].flatMap((x) => orders(s.replace(x, '')).map((w) => path(words, n, w, x)))
  assert.deepEqual(tests, deletions(s))
  const selection = reduce(tests, words.length)
  const values = words.map((w) => path(words, n, w))
  values.forEach((r, i) => assert.deepEqual(r, unitRow(i, words.length)))
  const D = selection.indices.map((i) => tests[i])
  const E = reduce([...D, ...values], words.length)
    .indices.slice(D.length)
    .map((i) => values[i - D.length])
  return { D, E }
}
function unitRow(i, m) {
  return Array.from({ length: m }, (_, j) => +(i === j))
}
function randomRow(s, words, n, mode, random, del) {
  const inputs = {}
  for (const x of s)
    inputs[x] =
      x === del
        ? Array.from({ length: n * n }, (_, i) => +(i % (n + 1) === 0))
        : mode === 'units'
          ? unit(n, random(n * n))
          : Array.from({ length: n * n }, () => random(101))
  return row(words, n, inputs, random(n))
}
function checkSmall() {
  // All coordinates of all evaluations on four matrix units. This spans all tests by multilinearity.
  const W = orders('ABCD'),
    rows = []
  for (let i = 0; i < 256; i++) {
    const inputs = {}
    for (let j = 0; j < 4; j++) inputs[letters[j]] = unit(2, (i >> (2 * j)) & 3)
    for (let start = 0; start < 2; start++)
      for (let end = 0; end < 2; end++) {
        const permuted = Object.fromEntries(
          Object.entries(inputs).map(([k, a]) => [k, start ? a.slice().reverse() : a]),
        )
        rows.push(row(W, 2, permuted, start ? 1 - end : end))
      }
  }
  const r = reduce(rows, 24)
  assert.equal(r.rank, 23)
  const alt = W.map((w) =>
    [...w].reduce((a, x, i) => a * [...w.slice(i + 1)].reduce((z, y) => (x > y ? -z : z), 1), 1),
  )
  assert.equal(reduce([alt, ...r.kernel], 24).rank, 1)
  assert.equal(reduce([...rows, ...deletions('ABCD')], 24).rank, 23)
  const small = reduce(rows, 24).indices.map((i) => rows[i])
  const lifted = [...letters].flatMap((x) =>
    small.map((line) =>
      orders(letters).map((w) => line[orders(letters.replace(x, '')).indexOf(w.replace(x, ''))]),
    ),
  )
  assert.equal(reduce(lifted, 120).rank, 71)
  // Lift the missing alternating identity separately at each input.
  const W5 = orders(letters)
  const ghosts = [...letters].map((x) => {
    const rest = orders(letters.replace(x, ''))
    return W5.map((w) => (w[0] === x ? alt[rest.indexOf(w.slice(1))] : 0))
  })
  const repairs = [...letters].map((x) => path(W5, 3, letters.replace(x, ''), x))
  const dot = (r, v) => r.reduce((a, b, i) => a + b * v[i], 0)
  for (const [i, v] of ghosts.entries()) {
    assert.ok(lifted.every((r) => dot(r, v) % 101 === 0))
    assert.deepEqual(
      repairs.map((r) => dot(r, v)),
      unitRow(i, 5),
    )
  }
  assert.equal(reduce([...lifted, ...repairs], 120).rank, 76)
  assert.equal(reduce([...rows, path(W, 3, 'ABCD')], 24).rank, 24)
}
if (process.argv[2] === '--example') {
  const result = discoverRelations('ABCD')
  const A = [1, 1, 0, 1],
    B = [1, 0, 1, 1]
  process.stdout.write(
    replay(result.terms[result.nested], result.sign, { A, B, C: A, D: B }).source,
  )
} else if (process.argv[2] === '--concepts') {
  checkSmall()
  const inputs = {
    A: [1, 1, 0, 1],
    B: [1, 0, 1, 1],
    C: [0, 1, 1, 1],
    D: [0, 1, 1, 0],
    E: [1, 0, 0, 2],
  }
  for (let k = 2; k <= 5; k++) {
    const r = discoverRelations(letters.slice(0, k))
    assert.equal(r.dimension, r.terms.length)
    for (const t of r.terms) replay(t, r.sign, inputs)
    console.log(
      JSON.stringify({
        k,
        dimension: r.dimension,
        nested: r.nested,
        sign: r.sign,
        terms: r.terms,
        dependency:
          k === 3 ? r.dependencies.find((v) => v.filter(Boolean).length === 3) : undefined,
      }),
    )
  }
} else {
  console.log('arity,seed,policy,size,deletion_budget,value_budget,deletion_rank,combined_rank')
  for (const s of ['ABCD', 'ABCDE']) {
    const words = orders(s),
      plan = designed(s)
    for (let seed = 1; seed <= 16; seed++)
      for (const mode of ['designed', 'shuffled', 'dense', 'units', 'small']) {
        let state = seed
        function random(n) {
          state ^= state << 13
          state ^= state >>> 17
          state ^= state << 5
          return Math.floor(((state >>> 0) / 4294967296) * n)
        }
        for (let i = 0; i < 20; i++) random(2)
        const n = mode === 'small' ? 2 : 3
        function draw(m) {
          const a = Array.from({ length: m }, (_, i) => i)
          for (let i = m - 1; i > 0; i--) {
            const j = random(i + 1)
            ;[a[i], a[j]] = [a[j], a[i]]
          }
          return a
        }
        let D, E
        if (mode === 'designed') {
          D = plan.D
          E = plan.E
        } else if (mode === 'shuffled') {
          const all = deletions(s)
          D = draw(words.length)
            .slice(0, plan.D.length)
            .map((i) => all[i])
          E = draw(words.length)
            .slice(0, plan.E.length)
            .map((i) => unitRow(i, words.length))
        } else {
          D = plan.D.map((_, i) => randomRow(s, words, n, mode, random, s[i % s.length]))
          E = plan.E.map(() => randomRow(s, words, n, mode, random))
        }
        const a = reduce(D, words.length).rank,
          b = reduce([...D, ...E], words.length).rank
        console.log([s.length, seed, mode, n, D.length, E.length, a, b].join(','))
      }
  }
}
