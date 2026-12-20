import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { geometry } from '../src/fields/geometry.ts'
import { tidalHistory } from '../src/fields/tides.ts'
const field = (id) =>
  geometry(readFileSync('examples/metric-' + id + '.tsr', 'utf8')).nodes[0].field
const close = (x, y, e = 1e-6) => assert.ok(Math.abs(x - y) < e, x + ' vs ' + y)
function diag(m, d) {
  m.forEach((row, i) => row.forEach((x, j) => close(x, i === j ? d[i] : 0)))
}
test('Schwarzschild radial fall measures varying vacuum tides', () => {
  const f = field('schwarzschild'),
    v = [0, 0, 0, Math.sqrt(1.5)]
  const a = tidalHistory(f, v, 11, 48)
  for (const {
    point: [r],
    tides,
    maps,
    drift,
  } of a) {
    const k = 1 / r ** 3
    diag(tides[0], [-2 * k, k, k])
    diag(tides[1], [-2 * k, k, k])
    diag(maps[2], [1, 1, 1])
    assert.ok(drift < 1e-6)
  }
  const end = a.at(-1)
  assert.ok(end.point[0] < 5)
  close(end.maps[0][1][1], end.point[0] / 6)
  close(end.maps[0][0][0], tidalHistory(f, v, 11, 96).at(-1).maps[0][0][0])
})
test('isotropic spacetime expands by cosh of proper time, even in a boosted frame', () => {
  for (const v of [
    [0, 0, 0, 1],
    [0.3, 0.4, 0.2, 1.5],
  ]) {
    const a = tidalHistory(field('isotropic'), v, 0.8, 48)
    for (const { properTime, tides, maps, ricciVV } of a) {
      const d = Array(3).fill(Math.cosh(properTime))
      diag(maps[0], d)
      diag(maps[2], d)
      diag(maps[1], [1, 1, 1])
      close(
        tides[0].reduce((s, row, i) => s + row[i], 0),
        ricciVV,
      )
    }
  }
})
test('mixed tides add at every sample and recover the prescribed directional scale factors', () => {
  const f = field('mixed')
  for (const { maps, tides, s } of tidalHistory(f, [0, 0, 0, 1], 1, 48)) {
    diag(maps[0], [1 + s * s, 1, 1 - (s * s) / 4])
    tides[0].forEach((row, i) => row.forEach((x, j) => close(x, tides[1][i][j] + tides[2][i][j])))
  }
  assert.throws(() => tidalHistory(f, [1, 0, 0, 1], 1), /timelike/)
  assert.throws(() => tidalHistory(f, [0, 0, 0, 1], 1, 0), /steps/)
})
