import { bianchiProof, bianchiLean } from './bianchi.ts'
import { theoremProgram } from './theorems.ts'

export type Identity = 'first' | 'second'
export type Session = {
  format: 'tensorscript/diagram-proof/1'
  identity: Identity
  premise: boolean
  moves: [string, string][]
}
export type Tile = { id: string; row: number; sign: number; word: string[]; rule: string }
const chart = bianchiProof(
  [
    'abstract V',
    'connection A : V over V',
    'assume torsionFree(A)',
    'Rbcd = curvature(A,^a,_b,_c,_d)',
    'Rcdb = curvature(A,^a,_c,_d,_b)',
    'Rdbc = curvature(A,^a,_d,_b,_c)',
    'prove Rbcd + Rcdb + Rdbc = zero',
  ].join('\n'),
)
const definitions = [
  'def br(x:R,y:R) = x*y - y*x',
  'def F(j:I,k:I,y:R,z:R) = D(j,z) - D(k,y) + br(y,z)',
  'def cov(i:I,x:R,t:R) = D(i,t) + br(x,t)',
  'def row(i:I,j:I,k:I,x:R,y:R,z:R) = cov(i,x,F(j,k,y,z))',
]
const cycles = ['ijkxyz', 'jkiyzx', 'kijzxy']
const rows = cycles.map((s) => 'row(' + [...s].join(',') + ')')
const bind = '(i:I,j:I,k:I,x:R,y:R,z:R)'
const args = '(i,j,k,x,y,z)'

// Each word is an ordered product. The separate row obligations below check
// these fourteen occurrences against cov(i,x,F(j,k,y,z)) by the Leibniz rule.
function expand(s: string, row: number): Tile[] {
  const [i, j, k, x, y, z] = s
  const d = (a: string, b: string) => 'D(' + a + ',' + b + ')'
  const products = [
    [d(i, d(j, z))],
    [d(i, d(k, y))],
    [d(i, y), z],
    [y, d(i, z)],
    [d(i, z), y],
    [z, d(i, y)],
    [x, d(j, z)],
    [x, d(k, y)],
    [d(j, z), x],
    [d(k, y), x],
    [x, y, z],
    [x, z, y],
    [y, z, x],
    [z, y, x],
  ]
  return products.map((word, n) => ({
    id: 'row' + (row + 1) + '.' + (n + 1),
    row,
    sign: [1, 4, 5, 7, 8, 11, 12].includes(n) ? -1 : 1,
    word,
    rule: n < 2 ? 'commuting' : n < 10 ? 'Leibniz' : 'associativity',
  }))
}
const first: Tile[] = chart.terms.map((t) => ({
  id: t.id,
  row: t.line - 4,
  sign: t.sign,
  word: t.factors.map((f) => f.name + '[' + f.indices.join(',') + ']'),
  rule: t.lemma,
}))
const second = cycles.flatMap(expand)
export function begin(identity: Identity): Session {
  return { format: 'tensorscript/diagram-proof/1', identity, premise: true, moves: [] }
}
function dual(a: Tile, b: Tile) {
  if (a.sign !== 1 || b.sign !== -1 || a.rule !== b.rule) return false
  if (a.rule === 'commuting') {
    const m = /^D\((.),D\((.),(.)\)\)$/.exec(a.word[0])!
    return b.word[0] === 'D(' + m[2] + ',D(' + m[1] + ',' + m[3] + '))'
  }
  if (a.id.startsWith('R'))
    return chart.pairs.some((p) => p.positive === a.id && p.negative === b.id)
  return a.word.join('*') === b.word.join('*')
}
function needs(a: Tile) {
  return a.rule === 'commuting' || a.id.startsWith('R')
}
export function replay(s: Session) {
  if (
    s?.format !== 'tensorscript/diagram-proof/1' ||
    !['first', 'second'].includes(s.identity) ||
    typeof s.premise !== 'boolean' ||
    !Array.isArray(s.moves) ||
    s.moves.length > 21
  )
    throw Error('Invalid diagram proof.')
  const tiles = s.identity === 'first' ? first : second
  const remaining = new Map(tiles.map((t) => [t.id, t]))
  const pairs = s.moves.map((move) => {
    if (!Array.isArray(move) || move.length !== 2) throw Error('Choose two occurrences.')
    const [a, b] = move.map((id) => remaining.get(id))
    if (!a || !b) throw Error('Unknown or already used occurrence.')
    if (a.sign === b.sign) throw Error('Pick opposite signs.')
    const [p, n] = a.sign === 1 ? [a, b] : [b, a]
    if (!dual(p, n))
      throw Error(
        s.identity === 'first'
          ? 'Keep the derivative or outer contraction fixed. Exchange only the symmetric lower slots.'
          : 'Keep every factor in order. Only mixed derivative directions may swap.',
      )
    if (!s.premise && needs(p))
      throw Error(
        p.rule === 'commuting'
          ? 'These derivatives need commuting directions.'
          : 'This swap requires torsion freedom throughout the chart.',
      )
    remaining.delete(p.id)
    remaining.delete(n.id)
    return { p, n }
  })
  const left = [...remaining.values()]
  const options = left
    .filter((a) => a.sign === 1 && (s.premise || !needs(a)))
    .flatMap((a) => left.filter((b) => dual(a, b)).map((b) => [a.id, b.id] as [string, string]))
  const goal = !left.length
    ? 'closed'
    : s.identity === 'second' && !s.premise && left.every((t) => t.rule === 'commuting')
      ? 'defect'
      : 'open'
  return { tiles, left, pairs, options, goal }
}
const sum = (terms: Tile[]) =>
  terms.map((t, i) => (t.sign === 1 ? (i ? ' + ' : '') : ' - ') + t.word.join('*')).join('')
export function exportProof(s: Session, core: string) {
  const { tiles, left, pairs, goal } = replay(s)
  if (goal === 'open') throw Error('Finish the cancellations before exporting a theorem.')
  if (s.identity === 'first') {
    const order = pairs.map(({ p }) => chart.pairs.findIndex((t) => t.positive === p.id))
    return { source: chart.source, lean: bianchiLean(chart.source, core, order), extension: 'tsr' }
  }
  const lines = [...definitions],
    uses: string[] = []
  rows.forEach((row, i) => {
    const name = 'expand' + i
    lines.push(
      'lemma ' + name + bind + ' : ' + row + ' = ' + sum(tiles.filter((t) => t.row === i)),
      '  normalize',
    )
    uses.push('  use ' + name + args)
  })
  for (const [i, { p, n }] of pairs.entries()) {
    const name = 'cancel' + (i + 1)
    const variables = [...cycles[0]].filter((v) => p.word.join('').includes(v))
    const params = '(' + variables.map((v) => v + ('ijk'.includes(v) ? ':I' : ':R')).join(',') + ')'
    lines.push(
      '# ' + p.id + ' with ' + n.id,
      'lemma ' + name + params + ' : ' + p.word.join('*') + ' = ' + n.word.join('*'),
    )
    if (needs(p)) lines.push('  assume commuting')
    lines.push('  normalize')
    uses.push('  use ' + name + '(' + variables.join(',') + ')')
  }
  lines.push(
    'theorem ' +
      (goal === 'closed' ? 'secondBianchi' : 'defect') +
      bind +
      ' : ' +
      rows.join(' + ') +
      ' = ' +
      (sum(left) || '0'),
  )
  if (goal === 'closed') lines.push('  assume commuting')
  const source = [...lines, ...uses, '  sum'].join('\n')
  return { source, lean: theoremProgram(source).lean, extension: 'thm' }
}
