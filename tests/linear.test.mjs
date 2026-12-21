import { linearCertificate, replayLinear } from '../src/proofs/linear-certificate.ts'
import { exact, plus, times } from '../src/language/scalars.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { compile, evaluate } from '../src/core.ts'
import { linearReport } from '../src/linear.ts'
import { algebra } from '../src/algebra.ts'
import { conform } from '../src/proofs/conformance.ts'
import { readFileSync } from 'node:fs'

const run = (s) => evaluate(compile(s)).values
test('inverse on triangular matrices in every supported dimension', () => {
  for (let n = 1; n <= 8; n++) {
    const data = Array.from({ length: n * n }, (_, i) =>
      i % n === Math.floor(i / n) ? 2 : i % n > Math.floor(i / n) ? 1 : 0,
    )
    const v = run(
      [
        'domain Rat',
        'space V = ' + n,
        'A : V -> V = matrix(' + data + ')',
        'd = det(A)',
        'X = inverse(A)',
        'Y = compose(X,A)',
        'I = identity(V)',
      ].join('\n'),
    )
    assert.deepEqual(v.d, [String(2 ** n)])
    assert.deepEqual(v.Y, v.I)
  }
})
const rect =
  'domain Rat\nspace V = 3\nspace W = 2\nA : V -> W = matrix(0,2,4,1,0,3)\nb : W = vector(1,2)'
test('rectangular change of basis with distinct frames and reversed minor', () => {
  const v = run(
    rect +
      '\nspaceX = minor(A,2 1,1 2)\nP : V -> V = matrix(2,1,0,0,1,0,0,0,2)\nQ : W -> W = matrix(1,2,0,3)\nB = rebase(A,P,Q)\nC = compose(inverse(Q),compose(A,P))',
  )
  assert.deepEqual(v.spaceX, ['2'])
  assert.deepEqual(v.B, v.C)
  assert.throws(() => compile(rect + '\nD = det(A)'), /square/)
  assert.throws(() => compile(rect + '\nD = minor(A,1 1,1 2)'), /distinct/)
})
test('rank three transforms two upper and one lower slot with the correct variance', () => {
  const v = run(
    'domain Rat\nspace U = 2\nspace V = 2\nP : U -> V = matrix(2,0,0,3)\nT : [V V* V] = tensor(1,1,1,1,1,1,1,1)\nS : [U U* U] = rebase(T,P)\nT2 = rebase(S,inverse(P))',
  )
  assert.deepEqual(v.S, ['1/2', '1/3', '3/4', '1/2', '1/3', '2/9', '1/2', '1/3'])
  assert.deepEqual(v.T2, v.T)
})
test('row swaps, exact affine family, inconsistency witness and unique solve', () => {
  const r = linearReport(rect, 'A', 'b')
  assert.deepEqual([r.rank, r.nullity], [2, 1])
  assert.deepEqual(r.kernel, [['-3', '-2', '1']])
  assert.deepEqual(r.image, [
    ['0', '1'],
    ['2', '0'],
  ])
  assert.deepEqual(r.solution, { status: 'infinite', particular: ['2', '1/2', '0'] })
  const singular = rect.replace('1,0,3', '0,2,4')
  assert.deepEqual(linearReport(singular, 'A', 'b').solution, {
    status: 'inconsistent',
    witness: ['-1', '1'],
    pairing: '1',
  })
  const square = rect.replace('V = 3', 'V = 2').replace('0,2,4,1,0,3', '0,2,1,0')
  assert.deepEqual(linearReport(square, 'A', 'b').solution, {
    status: 'unique',
    particular: run(square + '\nx = solve(A,b)').x,
  })
  assert.throws(() => linearReport(square.replace('b : W', 'b : V'), 'A', 'b'), /target/)
  assert.throws(() => linearReport(rect.replace('Rat', 'Int'), 'A'), /Rat/)
})
test('reject singular frames, missing guards, wrong spaces and contradictory premises', () => {
  const read = (k) => readFileSync('examples/conformance/basis' + k + '.tsr', 'utf8')
  const source = read(''),
    sample = read('-input')
  assert.throws(() => conform(source, sample.replace('2,1,0,3', '2,1,4,2')), /nonzero/)
  assert.throws(() => compile(source.replace('assume invertible(P)', '')), /invertible/)
  assert.throws(() => compile(source.replace('x : V', 'x : U')), /affected/)
  assert.throws(() => compile(source.replace('x,P', 'x,P,P')), /affected/)
  assert.throws(
    () =>
      algebra(
        compile(
          'domain Rat\nspace V = 2\nsymbol A : End(V)\nB = sub(A,A)\nassume invertible(B)\nX = inverse(B)',
        ),
      ),
    /identically zero/,
  )
  assert.throws(() => compile('domain Int\nspace V = 2\nA = identity(V)\nB = inverse(A)'), /Rat/)
})
test('inverting mixed named forms preserves the original ordered slots', () => {
  const p = compile(
    'domain Rat\nspace V = 2\nspace W = 2\nF : [V* W*] = tensor(1,2,0,1)\nG : [W V] = inverse(F)',
  )
  assert.deepEqual(p.nodes[0].slots.axes, ['V*', 'W*'])
  assert.deepEqual(evaluate(p).values.G, ['1', '-2', '0', '1'])
})

test('seeded rectangular systems give replayable witnesses in all 64 shapes', () => {
  let seed = 911
  const draw = () => BigInt(((seed = (seed * 16807) % 2147483647) % 9) - 4)
  const dot = (a, b) => a.reduce((s, x, i) => plus(s, times(x, b[i])), 0n)
  for (let m = 1; m <= 8; m++)
    for (let n = 1; n <= 8; n++)
      for (let j = 0; j < 4; j++) {
        const A = Array.from({ length: m }, () => Array.from({ length: n }, draw))
        if (j === 0) A[m - 1].fill(0n)
        if (j === 1 && m > 1) A[m - 1] = A[0].slice()
        const b = Array.from({ length: m }, draw)
        const source = [
          'domain Rat',
          'space U = ' + n,
          'space V = ' + m,
          'A : U -> V = matrix(' + A.flat() + ')',
          'b : V = vector(' + b + ')',
        ].join('\n')
        const { report: r } = replayLinear(source, linearCertificate(source, 'A', 'b'))
        assert.equal(r.rank + r.nullity, n)
        for (let i = 0; i < m; i++)
          for (let k = 0; k < n; k++)
            assert.equal(
              String(
                dot(
                  r.transform[i].map(exact),
                  A.map((row) => row[k]),
                ),
              ),
              r.rref[i][k],
            )
        for (const v of r.kernel) for (const row of A) assert.equal(dot(row, v.map(exact)), 0n)
        if (r.solution.witness) {
          const w = r.solution.witness.map(exact)
          for (let k = 0; k < n; k++)
            assert.equal(
              dot(
                w,
                A.map((row) => row[k]),
              ),
              0n,
            )
          assert.notEqual(dot(w, b), 0n)
        } else
          for (let i = 0; i < m; i++)
            assert.equal(dot(A[i], r.solution.particular.map(exact)), b[i])
        if (m === n) {
          const values = run(source + '\nd = det(A)' + (r.rank === n ? '\nx = solve(A,b)' : ''))
          assert.equal(values.d[0] === '0', r.rank < n)
          if (r.rank === n) assert.deepEqual(values.x, r.solution.particular)
        }
      }
})
