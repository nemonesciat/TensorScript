import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { diskCurvature } from '../src/fields/disk-curvature.ts'
for (const file of ['geodesic-atlas-1', 'geodesic-atlas-2', 'glue-fields-1']) {
  test('conformal curvature and Gauss–Bonnet on ' + file, () => {
    const source = readFileSync('examples/' + file + '.tsr', 'utf8')
    const flat = diskCurvature(source, 0)
    assert.equal(flat.sample([0.1, 0.2]).gaussian, flat.base)
    const field = diskCurvature(source, 1.2)
    const { cells, rows, columns, base } = field.grid(100)
    const integral =
      (((cells.reduce(
        (s, c) => s + c.gaussian * c.areaScale * (base ? Math.cos(c.point[1]) : 1),
        0,
      ) *
        2 *
        Math.PI) /
        columns) *
        (base ? Math.PI : 2 * Math.PI)) /
      rows
    assert.ok(Math.abs(integral - 4 * Math.PI * base) < 0.003)
    assert.ok(cells.every((c) => c.scalar === 2 * c.gaussian))
    assert.throws(() => field.sample([5, 0]))
    assert.throws(() => field.grid(2000))
    assert.throws(() => diskCurvature(source, NaN))
  })
}
