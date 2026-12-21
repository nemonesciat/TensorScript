import { compile, dimensions, evaluate, matches, scalarDomain, slotsOf } from '../core.ts'
import { exact, plus, times, oversized, type Exact } from '../language/scalars.ts'
import { linearReport } from '../linear.ts'

type Report = ReturnType<typeof linearReport>
const format = 'tensorscript/linear-certificate/1'
function check(ok: unknown, label: string): asserts ok {
  if (!ok) throw Error('Invalid linear certificate · ' + label)
}
function matrix(value: unknown, m: number, n: number, label: string): asserts value is string[][] {
  check(Array.isArray(value) && value.length === m, label)
  for (const row of value) {
    check(Array.isArray(row) && row.length === n, label)
    for (const s of row) {
      check(typeof s === 'string' && s.length <= 514 && /^-?\d+(\/[1-9]\d*)?$/.test(s), label)
      const x = exact(s)
      check(!oversized(x) && String(x) === s, label)
    }
  }
}
const indices = (n: number) => Array.from({ length: n }, (_, i) => i)
const unit = (i: number, j: number) => (i === j ? '1' : '0')

// The verifier does not invoke elimination. It checks the two factorizations,
// splitting identities, and solution witnesses using exact scalar products.
function verify(source: string, input: unknown, lean: boolean) {
  check(input && typeof input === 'object', 'envelope')
  const { report: r } = input as { report: Report }
  check(r && typeof r === 'object' && matches({ format, source, report: r }, input), 'source')
  const p = compile(source)
  const a = p.nodes.find((v) => v.name === r.name),
    b = p.nodes.find((v) => v.name === r.rhs)
  check(a?.kind === 'map' && scalarDomain(p) === 'Rat', 'map')
  check(
    r.rhs === undefined || (b?.kind === 'vector' && slotsOf(a).upper === slotsOf(b).upper),
    'rhs',
  )
  const [m, n] = dimensions(p, a),
    { values } = evaluate(p)
  const A = indices(m).map((i) => values[a.name].slice(i * n, (i + 1) * n))
  const {
    rank: k,
    pivots,
    transform: E,
    inverseTransform: F,
    rref: R,
    kernel: K,
    image: Y,
    solution,
  } = r
  check(Number.isInteger(k) && k >= 0 && k <= Math.min(m, n), 'rank')
  check(
    Array.isArray(pivots) &&
      pivots.length === k &&
      pivots.every((v, i) => Number.isInteger(v) && v > (pivots[i - 1] ?? 0) && v <= n),
    'pivots',
  )
  matrix(E, m, m, 'transform')
  matrix(F, m, m, 'inverse transform')
  matrix(R, m, n, 'rref')
  matrix(K, n - k, n, 'kernel')
  matrix(Y, k, m, 'image')
  const pivot = pivots.map((j) => j - 1),
    free = indices(n).filter((j) => !pivot.includes(j))
  for (const [i, row] of R.entries()) {
    check(
      row.every((x, j) => (i < k && j >= pivot[i]) || x === '0'),
      'leading zeros',
    )
    check(
      pivot.every((j, t) => row[j] === unit(i, t)),
      'pivot columns',
    )
  }
  check(
    matches(
      pivot.map((j) => A.map((row) => row[j])),
      Y,
    ),
    'image columns',
  )
  const lines = [
    'namespace TensorScriptLinear',
    '-- rank ' + k + ', nullity ' + (n - k) + ', pivot columns ' + pivots.join(', '),
  ]
  let equations = 0
  const rat = (s: string) => '(' + s + ' : Rat)'
  function dot(label: string, x: string[], y: string[], target: string) {
    check(x.length === y.length, label)
    const v = x.reduce<Exact>((s, t, i) => plus(s, times(exact(t), exact(y[i]))), 0n)
    check(String(v) === target, label)
    if (lean) {
      const terms = x.map((t, i) => rat(t) + ' * ' + rat(y[i])).join(' + ') || rat('0')
      lines.push(
        'theorem ' +
          label +
          '_' +
          equations +
          ' : ' +
          terms +
          ' = ' +
          rat(target) +
          ' := by decide +kernel',
      )
    }
    equations++
  }
  function product(
    label: string,
    left: string[][],
    right: string[][],
    width: number,
    result: (i: number, j: number) => string,
  ) {
    for (const [i, row] of left.entries())
      for (let j = 0; j < width; j++)
        dot(
          label,
          row,
          right.map((v) => v[j]),
          result(i, j),
        )
  }
  product('reduceRows', E, A, n, (i, j) => R[i][j])
  product('undoRows', F, E, m, unit)
  product('redoRows', E, F, m, unit)
  // A = Y R₀ and E₀ Y = I guarantee spanning and independence of the image.
  const image = indices(m).map((i) => Y.map((y) => y[i]))
  product('factor', image, R.slice(0, k), n, (i, j) => A[i][j])
  product('independent', E.slice(0, k), image, k, unit)
  // Coordinates in the domain basis are the first k reduced equations
  // followed by the free coordinates. Check both inverse identities.
  const B = indices(n).map((i) => [...pivot.map((j) => unit(i, j)), ...K.map((v) => v[i])])
  const C = R.slice(0, k).concat(free.map((i) => indices(n).map((j) => unit(i, j))))
  product('coordinates', C, B, n, unit)
  product('reconstruct', B, C, n, unit)
  product(
    'kernel',
    A,
    indices(n).map((i) => K.map((v) => v[i])),
    n - k,
    () => '0',
  )
  let verified
  if (b) {
    const rhs = values[b.name]
    check(solution, 'solution')
    if (solution.status === 'inconsistent') {
      const { witness, pairing } = solution
      matrix([witness], 1, m, 'separating covector')
      check(witness && pairing && pairing !== '0', 'nonzero pairing')
      product('annihilate', [witness], A, n, () => '0')
      dot('separate', witness, rhs, pairing)
      if (lean) lines.push('theorem nonzero : ' + rat(pairing) + ' ≠ 0 := by decide +kernel')
      verified = { status: 'inconsistent', witness, pairing }
    } else {
      const { particular } = solution
      matrix([particular], 1, n, 'particular')
      check(particular, 'particular')
      for (const [i, row] of A.entries()) dot('solve', row, particular, rhs[i])
      verified = { status: k === n ? 'unique' : 'infinite', particular }
    }
  }
  // Check the entire fiber over arbitrary rational coordinates, not just a sample.
  // Parameter values can be recovered from the free entries of x - particular.
  if (lean) {
    const xs = indices(n).map((i) => 'x' + i)
    function fiber(label: string, rhs: string[], base?: string[]) {
      const lhs = A.map(
        (row, i) =>
          '(' + row.map((v, j) => rat(v) + ' * ' + xs[j]).join(' + ') + ' = ' + rat(rhs[i]) + ')',
      ).join(' ∧ ')
      const result = base
        ? xs
            .map((x, j) => {
              const terms = free.map(
                (f, i) => rat(K[i][j]) + ' * (' + xs[f] + ' - ' + rat(base[f]) + ')',
              )
              return '(' + x + ' = ' + [rat(base[j]), ...terms].join(' + ') + ')'
            })
            .join(' ∧ ')
        : 'False'
      lines.push(
        'set_option maxHeartbeats 2000000 in',
        'theorem ' +
          label +
          ' (' +
          xs.join(' ') +
          ' : Rat) : (' +
          lhs +
          ') ↔ (' +
          result +
          ') := by grind',
      )
    }
    fiber(
      'kernelDescription',
      indices(m).map(() => '0'),
      xs.map(() => '0'),
    )
    if (b) fiber('solutionDescription', values[b.name], verified?.particular)
  }
  const expected = {
    format: 'tensorscript/linear/1',
    domain: 'Rat',
    name: a.name,
    rhs: b?.name,
    sourceSpace: slotsOf(a).lower,
    targetSpace: slotsOf(a).upper,
    rank: k,
    nullity: n - k,
    pivots,
    rref: R,
    transform: E,
    inverseTransform: F,
    kernel: K,
    image: Y,
    solution: verified,
  }
  check(matches(JSON.parse(JSON.stringify(expected)), r), 'metadata or solution status')
  return { report: r, equations, lean: lines.concat('end TensorScriptLinear', '').join('\n') }
}

export function linearCertificate(source: string, name: string, rhs?: string) {
  const report: Report = JSON.parse(JSON.stringify(linearReport(source, name, rhs)))
  const certificate = { format, source, report }
  verify(source, certificate, false)
  return certificate
}
export function replayLinear(source: string, certificate: unknown) {
  const { report, equations } = verify(source, certificate, false)
  return { report, equations }
}
export function linearLean(source: string, certificate: unknown) {
  return verify(source, certificate, true).lean
}

// Append this instance to lean/mathlib/RankNullity.lean. The kernel checks
// the three factor identities from the actual entries, including empty factors.
export function rankLeanInstance(source: string, certificate: unknown) {
  const { report: r } = replayLinear(source, certificate)
  const k = r.image.length,
    m = r.rref.length,
    n = r.rref[0].length
  const data = evaluate(compile(source)).values[r.name]
  function matrixDef(
    name: string,
    rows: number,
    cols: number,
    entry: (i: number, j: number) => string,
  ) {
    const literal =
      rows * cols === 0
        ? '0'
        : 'Matrix.of ![' +
          indices(rows)
            .map(
              (i) =>
                '![' +
                indices(cols)
                  .map((j) => entry(i, j))
                  .join(', ') +
                ']',
            )
            .join(', ') +
          ']'
    return 'def ' + name + ' : Matrix (Fin ' + rows + ') (Fin ' + cols + ') ℚ := ' + literal
  }
  return [
    'namespace TensorScriptInstance',
    '-- ' + r.name + ' from ' + r.sourceSpace + ' to ' + r.targetSpace,
    matrixDef('A', m, n, (i, j) => data[i * n + j]),
    matrixDef('R', k, n, (i, j) => r.rref[i][j]),
    matrixDef('J', n, k, (i, j) => unit(i + 1, r.pivots[j])),
    matrixDef('Y', m, k, (i, j) => r.image[j][i]),
    matrixDef('L', k, m, (i, j) => r.transform[i][j]),
    'set_option maxRecDepth 4000',
    'set_option maxHeartbeats 2000000',
    'theorem dimensions : Module.finrank ℚ (LinearMap.range A.mulVecLin) = ' +
      k +
      ' ∧ Module.finrank ℚ (LinearMap.ker A.mulVecLin) = ' +
      r.kernel.length +
      ' :=',
    '  TensorScript.matrixDimensions A R J Y L (by decide +kernel) (by decide +kernel) (by decide +kernel)',
    'end TensorScriptInstance',
    '',
  ].join('\n')
}
