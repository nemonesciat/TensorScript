import { generator } from './tasks.mjs'
import { readFileSync } from 'node:fs'
import { prove, mine, matrix, verifyLemma, guidance } from '../../src/lemmaPlanning.ts'
const K = JSON.parse(readFileSync(new URL('./gram.json', import.meta.url), 'utf8'))
const lemmas = new Set()
const demos = []
const cap = 24
if (!process.argv.includes('--lean'))
  console.log(
    'stream,seed,arm,lemma,fit,selection,setup,cells,anchors,hits,edges,checks,steps,expanded,uses,queries,reference,packed',
  )
for (let seed = 1; seed <= 24; seed++)
  for (const stream of ['shared', 'shift', 'uniform']) {
    const { task, rand } = generator(seed, stream)
    const training = Array.from({ length: 8 }, () => task(true)),
      evaluation = Array.from({ length: 64 }, () => task(false))
    const known = training.map(([a, b]) => prove(a, b, 480, '', false))
    const fit = known.reduce((s, r) => s + r.cost, 0)
    const { winner, frequency, cells } = mine(known.map((r) => r.proof.join('')))
    const bank = [...new Set(['', frequency, winner])]
    let selection = 0,
      min = Infinity,
      chosen = ''
    for (const w of bank) {
      let loss = Math.max(0, w.length - 1)
      for (const [a, b] of training) {
        const r = prove(a, b, cap, w)
        selection += r.cost
        loss += r.proof ? r.cost : cap
      }
      if (loss < min) {
        min = loss
        chosen = w
      }
      if (w) {
        verifyLemma(w)
        lemmas.add(w)
      }
    }
    if (process.argv.includes('--lean')) {
      if (stream === 'shared' && seed === 1 && winner)
        for (const [a, b] of evaluation) {
          const { proof } = prove(a, b, cap, winner)
          if (proof?.length === 1 && proof[0] === winner) demos.push({ a, b, winner })
        }
      continue
    }
    const shuffle = () => {
      const a = Array.from({ length: 120 }, (_, i) => i)
      for (let i = 119; i; i--) {
        const j = rand(i + 1)
        ;[a[i], a[j]] = [a[j], a[i]]
      }
      return a
    }
    const anchors = shuffle()
        .slice(0, 24)
        .map((i) => i + 1),
      p = shuffle(),
      nullK = p.map((i) => p.map((j) => K[i][j]))
    const ref = evaluation.map(([a, b]) => prove(a, b, 480, '', false).proof.join(''))
    for (const [arm, w, hint] of [
      ['forward', ''],
      ['both', ''],
      ['frequency', frequency],
      ['savings', winner],
      ['select', chosen],
      ['similarity', '', guidance(K, anchors, 'similarity')],
      ['transition', '', guidance(K, anchors, 'transition')],
      ['subgoal', '', guidance(K, anchors, 'subgoal')],
      ['shuffle', '', guidance(nullK, anchors, 'subgoal')],
      ['joint', chosen, guidance(K, anchors, 'subgoal')],
    ]) {
      let hits = 0,
        edges = 0,
        checks = 0,
        steps = 0,
        expanded = 0,
        uses = 0,
        queries = 0,
        reference = 0,
        packed = 0
      for (const [i, [a, b]] of evaluation.entries()) {
        const r = prove(a, b, cap, w, arm !== 'forward', hint)
        edges += r.cost
        checks += r.lookups
        if (r.proof) {
          hits++
          steps += r.proof.length
          expanded += r.proof.join('').length
          uses += r.proof.filter((t) => t === w).length
          if (w && r.proof.includes(w)) queries++
        }
        reference += ref[i].length
        packed += ref[i].length - (w ? (ref[i].split(w).length - 1) * (w.length - 1) : 0)
      }
      const adaptive = ['joint', 'select'].includes(arm),
        mined = adaptive || ['frequency', 'savings'].includes(arm)
      const extra = adaptive ? selection : 0,
        setup = adaptive
          ? bank.reduce((a, b) => a + Math.max(0, b.length - 1), 0)
          : Math.max(0, w.length - 1)
      const obs = ['transition', 'subgoal', 'joint', 'shuffle'].includes(arm) ? 96 : 0
      if (
        fit > 3840 ||
        cells > 992 ||
        selection > 576 ||
        edges > 1536 ||
        setup > 10 ||
        checks > 64 * 24 * 25
      )
        throw Error('budget')
      console.log(
        [
          stream,
          seed,
          arm,
          w,
          mined ? fit : 0,
          extra,
          setup,
          mined ? cells : 0,
          obs,
          hits,
          edges,
          checks,
          steps,
          expanded,
          uses,
          queries,
          reference,
          packed,
        ].join(','),
      )
    }
  }
if (process.argv.includes('--lean')) {
  console.log(
    'import ATG.LemmaPlanning\nimport Mathlib.Data.ZMod.Basic\nnamespace ATG.LemmaPlanning.Generated\nvariable {R : Type} [CommRing R]',
  )
  for (const w of [...lemmas].sort()) {
    const [a, b, c, d] = matrix(w)
    console.log(
      'theorem lemma' +
        w +
        ' (x y : R) : run [' +
        [...w].map((t) => t === 'L').join(', ') +
        '] (x,y) = (' +
        a +
        '*x + ' +
        b +
        '*y, ' +
        c +
        '*x + ' +
        d +
        '*y) := by\n  apply Prod.ext <;> simp [run, step] <;> ring',
    )
  }
  for (const { a, b, winner } of demos)
    console.log(
      'theorem reuse' +
        a +
        ' : run [' +
        [...winner].map((t) => t === 'L').join(', ') +
        '] ((' +
        Math.floor(a / 11) +
        ' : ZMod 11), ' +
        (a % 11) +
        ') = (' +
        Math.floor(b / 11) +
        ', ' +
        (b % 11) +
        ') := by\n  rw [lemma' +
        winner +
        ']\n  decide',
    )
  console.log('end ATG.LemmaPlanning.Generated')
}
