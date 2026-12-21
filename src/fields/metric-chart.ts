import {
  type Poly,
  parseMetricPoly,
  exactAt,
  partial,
  plus,
  minus,
  multiplyPoly,
  isZero,
  formatPoly,
  fractionText,
} from './polynomial.ts'
export const isMetricChart = (source: string) => /^\s*metricChart\s+/m.test(source)

function readMetric(source: string) {
  if (source.length > 16384) throw Error('Use at most 16384 characters.')
  const lines = source
    .split(/\r?\n/)
    .map((s) => s.split('#')[0].trim())
    .filter(Boolean)
  const chart = /^metricChart\s+([A-Za-z]\w*)\(([^()]+)\)$/.exec(lines[0] ?? '')
  if (!chart) throw Error('Start with metricChart M(x,y,z).')
  const vars = chart[2].split(',').map((v) => v.trim()),
    n = vars.length
  if (n < 2 || n > 4) throw Error('Use two to four coordinates.')
  const def = /^g\s*=\s*metric\(\s*(\w+)\s*;\s*(.+)\)$/.exec(lines[1] ?? '')
  if (!def || def[1] !== chart[1])
    throw Error('Define g = metric(' + chart[1] + '; row-major entries).')
  const entries = def[2].split(',').map((s) => s.trim())
  if (entries.length !== n * n) throw Error('Expected ' + n * n + ' metric components.')
  const call = /^([A-Za-z]\w*)\s*=\s*(einstein|ricci)\(\s*g\s*\)$/.exec(lines[2] ?? '')
  if (!call || call[1] === 'g') throw Error('Use G = einstein(g) or substitute ricci(g).')
  if (
    lines.length !== 4 ||
    !new RegExp('^prove\\s+divergence\\(\\s*' + call[1] + '\\s*\\)\\s*=\\s*zero$').test(lines[3])
  )
    throw Error('Finish with prove divergence(' + call[1] + ') = zero.')
  return { chart: chart[1], vars, entries, target: call[2], name: call[1] }
}

// All intermediate denominators are powers of H = 2 det(g). Computing
// numerators directly avoids symbolic division and floating-point zero tests.
export function metricGeometry(source: string, point?: number[]) {
  const spec = readMetric(source)
  const { vars, entries, target } = spec,
    n = vars.length
  const axes = Array.from({ length: n }, (_, i) => i)
  const lit = (s: string) => parseMetricPoly(s, vars)
  const z = lit('0'),
    one = lit('1'),
    two = lit('2')
  let budget = 1800000
  function mul(a: Poly, b: Poly) {
    budget -= a.terms.size * b.terms.size
    if (budget < 0) throw Error('Metric work limit exceeded. Simplify the entries.')
    return multiplyPoly(a, b)
  }
  const sum = (f: (i: number) => Poly) => axes.reduce((a, i) => plus(a, f(i)), z)
  const matrix = (f: (i: number, j: number) => Poly) => axes.map((i) => axes.map((j) => f(i, j)))
  const g = matrix((i, j) => lit(entries[i * n + j]))
  for (const i of axes)
    for (const j of axes)
      if (!isZero(minus(g[i][j], g[j][i])))
        throw Error('Metric must be symmetric at ' + vars[i] + ', ' + vars[j] + '.')
  function determinant(rows: number[], cols: number[]): Poly {
    if (!rows.length) return one
    return cols.reduce((p, j, k) => {
      const a = g[rows[0]][j]
      if (isZero(a)) return p
      return (k % 2 ? minus : plus)(
        p,
        mul(
          a,
          determinant(
            rows.slice(1),
            cols.filter((x) => x !== j),
          ),
        ),
      )
    }, z)
  }
  const det = determinant(axes, axes)
  if (isZero(det)) throw Error('Metric determinant is identically zero.')
  if (
    point &&
    (point.length !== n || !point.every((x) => Number.isSafeInteger(x) && Math.abs(x) <= 100))
  )
    throw Error('Use one integer per coordinate between −100 and 100.')
  const loc = point?.map(BigInt)
  if (loc && exactAt(det, loc) === 0n)
    throw Error('det g = 0 at this point. Choose a regular point.')
  const H = mul(two, det),
    powers = [one]
  for (let k = 1; k <= 5; k++) powers.push(mul(H, powers[k - 1]))
  const adj = matrix((i, j) => {
    const c = determinant(
      axes.filter((a) => a !== j),
      axes.filter((b) => b !== i),
    )
    return (i + j) % 2 ? minus(z, c) : c
  })
  const inverse = matrix((i, j) => mul(two, adj[i][j]))
  const derivative = (p: Poly, k: number, i: number) =>
    minus(mul(partial(p, i), H), mul(mul(lit(String(k)), p), partial(H, i)))
  const gamma = axes.map((a) =>
    matrix((i, j) =>
      sum((b) =>
        mul(adj[a][b], minus(plus(partial(g[b][j], i), partial(g[b][i], j)), partial(g[i][j], b))),
      ),
    ),
  )
  const compatibility = axes.map((k) =>
    matrix((i, j) =>
      minus(
        mul(H, partial(g[i][j], k)),
        sum((a) => plus(mul(gamma[a][k][i], g[a][j]), mul(gamma[a][k][j], g[i][a]))),
      ),
    ),
  )
  const curvature = axes.map((a) =>
    axes.map((b) =>
      matrix((i, j) =>
        plus(
          minus(derivative(gamma[a][j][b], 1, i), derivative(gamma[a][i][b], 1, j)),
          sum((k) =>
            minus(mul(gamma[a][i][k], gamma[k][j][b]), mul(gamma[a][j][k], gamma[k][i][b])),
          ),
        ),
      ),
    ),
  )
  const ric = matrix((i, j) => sum((a) => curvature[a][i][a][j]))
  const halfScalar = sum((i) => sum((j) => mul(adj[i][j], ric[i][j])))
  const scalar = mul(two, halfScalar)
  const G = matrix((i, j) => minus(mul(H, ric[i][j]), mul(halfScalar, g[i][j])))
  function contract(tensor: Poly[][]) {
    const mixed = matrix((i, j) => sum((k) => mul(inverse[i][k], tensor[k][j])))
    // ∇_i T^i_j = ∂_i T^i_j + Γ^i_ik T^k_j − Γ^k_ij T^i_k.
    const pieces = axes.map((j) => [
      sum((i) => derivative(mixed[i][j], 4, i)),
      sum((i) => sum((k) => mul(gamma[i][i][k], mixed[k][j]))),
      minus(
        z,
        sum((i) => sum((k) => mul(gamma[k][i][j], mixed[i][k]))),
      ),
    ])
    const divergence = pieces.map((row) => row.reduce(plus, z))
    return { mixed, pieces, divergence }
  }
  const rawRic = contract(matrix((i, j) => mul(H, ric[i][j])))
  const { mixed, pieces, divergence } = target === 'einstein' ? contract(G) : rawRic
  const halfGradient = axes.map((j) => mul(H, derivative(halfScalar, 3, j)))
  const bianchi = axes.map((j) => minus(rawRic.divergence[j], halfGradient[j]))
  const sample = (p: Poly, power: number) => {
    const value = (f: Poly): Poly => ({ dimension: n, terms: new Map([[0, exactAt(f, loc!)]]) })
    return isZero(p) || exactAt(p, loc!) === 0n
      ? '0'
      : fractionText(value(p), value(powers[power]), vars)
  }
  const nodes: {
    values?: string[]
    name: string
    formula: string
    slots: string
    components: string[]
  }[] = []
  function record(name: string, formula: string, slots: string, values: Poly[], power: number) {
    nodes.push({
      name,
      formula,
      slots,
      ...(loc ? { values: values.map((p) => sample(p, power)) } : {}),
      components: values.map((p) => fractionText(p, powers[power], vars)),
    })
  }
  record('g', 'gᵢⱼ', '__', g.flat(), 0)
  record('inverse', 'gⁱʲ = adj(g)ⁱʲ / det g', '^^', inverse.flat(), 1)
  record('Γ', 'Γᵃᵢⱼ = ½ gᵃᵇ(∂ᵢgᵦⱼ + ∂ⱼgᵦᵢ − ∂ᵦgᵢⱼ)', '^__', gamma.flat(2), 1)
  record('∇g', '∇ₖgᵢⱼ = ∂ₖgᵢⱼ − Γᵃₖᵢ gₐⱼ − Γᵃₖⱼ gᵢₐ', '___', compatibility.flat(2), 1)
  record('Riemann', 'Rᵃᵦᵢⱼ = ∂ᵢΓᵃⱼᵦ − ∂ⱼΓᵃᵢᵦ + Γᵃᵢₖ Γᵏⱼᵦ − Γᵃⱼₖ Γᵏᵢᵦ', '^___', curvature.flat(3), 2)
  record('Ric', 'Ricᵢⱼ = Rᵃᵢₐⱼ', '__', ric.flat(), 2)
  record('S', 'S = gⁱʲ Ricᵢⱼ', '', [scalar], 3)
  record('G', 'Gᵢⱼ = Ricᵢⱼ − ½ S gᵢⱼ', '__', G.flat(), 3)
  record(
    'Mixed',
    'Tⁱⱼ = gⁱᵏ ' + (target === 'einstein' ? 'G' : 'Ric') + 'ₖⱼ',
    '^_',
    mixed.flat(),
    4,
  )
  record('Divergence', '∇ᵢTⁱⱼ = ∂ᵢTⁱⱼ + Γⁱᵢₖ Tᵏⱼ − Γᵏᵢⱼ Tⁱₖ', '_', divergence, 5)
  const expressions = (row: Poly[]) => row.map((p) => fractionText(p, powers[5], vars))
  return {
    ...spec,
    ...(loc ? { point, samples: pieces.map((row) => row.map((p) => sample(p, 5))) } : {}),
    ricciDivergence: expressions(rawRic.divergence),
    halfGradient: expressions(halfGradient),
    contracted: bianchi.every(isZero),
    determinant: formatPoly(det, vars),
    nodes,
    parts: pieces.map((row) => row.map((p) => fractionText(p, powers[5], vars))),
    compatible: compatibility.flat(2).every(isZero),
    closed: divergence.every(isZero),
  }
}
