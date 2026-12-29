import assert from 'node:assert/strict'
import { test } from 'node:test'
import { execFileSync } from 'node:child_process'
import { localPatch } from '../src/local-patch.ts'

const solve = (edges, protectedIds = [], weights = ['1', '1', '1']) =>
  localPatch({ mode: 'offsets', weights, edges, protected: protectedIds })
test('CLI solves pinned and free components including rational centering', () => {
  const got = JSON.parse(
    execFileSync(
      process.execPath,
      ['--experimental-strip-types', 'src/cli.mjs', 'local-patch', 'examples/local.patch.json'],
      { encoding: 'utf8' },
    ),
  )
  assert.deepEqual(got, {
    status: 'compatible',
    coefficients: ['0', '1/2', '1', '-3/2', '1/2'],
    action: '9/2',
  })
})
test('all 125 integer triangles agree with the cycle criterion', () => {
  for (let a = -2; a <= 2; a++)
    for (let b = -2; b <= 2; b++)
      for (let c = -2; c <= 2; c++) {
        const r = solve(
          [
            [0, 1, String(a)],
            [1, 2, String(b)],
            [0, 2, String(c)],
          ],
          [0],
        )
        if (a + b === c) {
          assert.deepEqual(r.coefficients, ['0', String(a), String(c)])
          assert.equal(r.action, String(a * a + c * c))
        } else {
          assert.equal(r.status, 'obstructed')
          assert.equal(Math.abs(Number(r.residual)), Math.abs(a + b - c))
          assert.equal(r.walk[0], r.walk.at(-1))
          assert.equal(r.increments.length, r.walk.length - 1)
          assert.equal(
            r.increments.reduce((s, x) => s + Number(x), 0),
            Number(r.residual),
          )
        }
      }
})
test('protection can obstruct a tree and a loop can obstruct itself', () => {
  assert.equal(solve([[1, 2, '1/2']], [1, 2]).status, 'obstructed')
  assert.equal(solve([[1, 1, '-1']]).status, 'obstructed')
  assert.equal(
    solve([
      [1, 2, '1/2'],
      [1, 2, '3/5'],
    ]).status,
    'obstructed',
  )
  assert.deepEqual(solve([[1, 2, '1/2']]).coefficients, ['0', '-1/4', '1/4'])
})
const blocks = (energy, charts = [], pins = []) =>
  localPatch({ mode: 'blocks', energy, charts, protected: pins })
test('overlaps written once, ties deterministic, protected conflicts refused', () => {
  assert.deepEqual(
    blocks(
      [1, 2, 2, 3],
      [
        [1, 2],
        [2, 3],
      ],
    ),
    { status: 'compatible', local: [3, 1], union: [1, 2, 3], retained: 5, total: 8 },
  )
  assert.deepEqual(blocks([1, 2, 2, 3], [], [3]).local, [1, 2])
  assert.deepEqual(blocks([0, 0]).local, [])
  assert.deepEqual(blocks([1, 2], [[1]], [1]).conflict, [1])
  assert.equal(blocks([1, 2], [], [1]).status, 'obstructed')
})
test('reject malformed data and unsupported protection fields', () => {
  for (const f of [
    () => blocks([-1]),
    () => blocks([Infinity]),
    () => blocks([1], [[2]]),
    () => solve([[0, 2, '2/0']]),
    () => solve([], [], ['0']),
    () => solve([[0, 3, '1']]),
    () => localPatch({ mode: 'blocks', energy: [1], charts: [], protect: [0], protected: [] }),
  ])
    assert.throws(f)
})
