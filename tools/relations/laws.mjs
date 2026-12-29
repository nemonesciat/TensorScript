// Lift discovered terms to propositions over arbitrary unital associative rings.
import { discoverRelations } from '../../src/relationDiscovery.ts'
import assert from 'node:assert/strict'
function expr(t) {
  if (typeof t === 'string') return t
  return t.join
    ? '(' + expr(t.a) + ' * ' + expr(t.b) + ')'
    : '(bracket ' + expr(t.a) + ' ' + expr(t.b) + ')'
}
console.log(
  'import ATG.RelationDiscovery\nnamespace ATG.RelationDiscovery.Generated\nvariable {R : Type} [Ring R]',
)
for (const s of ['AB', 'ABC', 'ABCD', 'ABCDE']) {
  const result = discoverRelations(s)
  assert.equal(result.sign, -1)
  const args = [...s].join(' ')
  for (const [j, t] of result.terms.entries()) {
    const id = 'op' + s.length + '_' + j
    console.log('def ' + id + ' (' + args + ' : R) := ' + expr(t))
    const cases = [...s].map((x) => id + ' ' + args.replace(x, '(1 : R)') + ' = 0')
    console.log(
      'theorem vanishes' +
        s.length +
        '_' +
        j +
        ' (' +
        args +
        ' : R) : ' +
        cases.join(' ∧ ') +
        ' := by\n  simp [' +
        id +
        ', bracket]',
    )
  }
  if (s.length === 3) {
    const v = result.dependencies.find((v) => v.filter(Boolean).length === 3)
    const parts = []
    v.forEach((c, i) => {
      if (!c) return
      assert.ok(c === 1 || c === 100)
      const [a, b, d] = result.words[i]
      parts.push((c === 1 ? '' : '-') + '(bracket (bracket ' + a + ' ' + b + ') ' + d + ')')
    })
    console.log(
      'theorem discovered (A B C : R) : ' +
        parts.join(' + ') +
        ' = 0 := by\n  unfold bracket\n  noncomm_ring\n#print axioms discovered',
    )
  }
}
console.log('end ATG.RelationDiscovery.Generated')
