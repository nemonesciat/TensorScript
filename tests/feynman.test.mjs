import test from 'node:test'
import assert from 'node:assert/strict'
import { atlas } from '../src/feynman-atlas.ts'
import { graphSource, readGraph, analyze, gammaTrace, vacuumShift } from '../src/feynman.ts'

test('Atlas routing balances every independent coefficient at every interaction', () => {
  const keys = new Set()
  atlas.forEach(({ graph }, i) => {
    assert.deepEqual(readGraph(graphSource(graph)), graph)
    const { loops, vertices, qed } = analyze(graph)
    assert.equal(loops, [0, 1, 1, 1, 2, 2, 2, 1, 3, 3, 4, 4][i])
    assert.equal(qed.coupling, [2, 2, 2, 3, 4, 4, 4, 4, 6, 6, 8, 8][i])
    assert.equal(qed.fermionLoops, [2, 6, 7].includes(i) ? 1 : 0)
    assert.equal(qed.amplitude.startsWith('−'), !!qed.fermionLoops)
    assert.equal(qed.routing.chords.length, loops)
    const { flow, chords } = qed.routing
    chords.forEach((j, k) => assert.deepEqual(flow[j], { ['k' + (k + 1)]: 1 }))
    for (const u of vertices)
      for (const k of new Set(flow.flatMap(Object.keys))) {
        assert.equal(
          graph.edges.reduce(
            (s, { a, b }, j) => s + ((b === u) - (a === u)) * (flow[j][k] ?? 0),
            0,
          ),
          0,
        )
      }
    keys.add(qed.key)
  })
  assert.equal(keys.size, atlas.length)
})
test('Topology ignores layout, photon direction and storage order, distinguishes external permutations', () => {
  const g = structuredClone(atlas[4].graph),
    before = analyze(g).qed
  g.points.reverse()
  for (const e of g.edges.reverse()) {
    e.a = g.points.length - 1 - e.a
    e.b = g.points.length - 1 - e.b
    if (e.type === 'photon') [e.a, e.b] = [e.b, e.a]
    e.bend = 0
  }
  const after = analyze(g).qed
  assert.equal(before.key, after.key)
  assert.notEqual(before.labelled, after.labelled)
})
test('No QED result for broken ports, disconnection, decorative particles or malformed input', () => {
  for (const change of [
    (g) => (g.edges[0].type = 'scalar'),
    (g) => (g.edges[0].type = 'gluon'),
    (g) => g.edges.pop(),
    (g) => g.points.push(g.points[0]),
    (g) => (g.edges[0] = { ...g.edges[1] }),
  ]) {
    const g = structuredClone(atlas[2].graph)
    change(g)
    assert.equal(analyze(g).qed, null)
  }
  for (const s of ['leg 0 0 0', 'qed 1\nvertex Infinity 1 2', 'qed 1\nvertex 1 2 3\nphoton 1 1 0'])
    assert.throws(() => readGraph(s))
})
test('Dirac pairings and subtracted polarization', () => {
  assert.equal(
    gammaTrace(['a', 'b', 'c', 'd']),
    '4 η(c,d) η(a,b) -4 η(b,d) η(a,c) +4 η(b,c) η(a,d)',
  )
  assert.equal(gammaTrace(['a']), '0')
  assert.equal(gammaTrace([]), '4')
  assert.throws(() => gammaTrace(Array(9).fill('x')))
  assert.equal(vacuumShift(0), 0)
  assert.ok(Math.abs((vacuumShift(1e-7) / 1e-7) * 137.035999 * 15 * Math.PI - 1) < 1e-7)
  assert.ok(Math.abs(vacuumShift(1) - vacuumShift(1, 512)) < 1e-11)
  assert.throws(() => vacuumShift(-1))
})
