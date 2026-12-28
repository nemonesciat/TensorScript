import { readFileSync, writeFileSync } from 'node:fs'
import { Library, prove, search, table } from '../../src/rewrite.ts'
const read = (i) => JSON.parse(readFileSync(new URL('program' + i + '.json', import.meta.url)))
const programs = process.argv.includes('--replay')
  ? JSON.parse(readFileSync(new URL('plan.json', import.meta.url))).programs
  : Array.from({ length: 16 }, (_, i) => read(i))
const lib = new Library(),
  auto = new Library(),
  tasks = [],
  analysis = []
for (let i = 0; i < 8; i++) {
  const source = programs[i].source
  const { exact, states } = search(source)
  const candidates = [programs[i], programs[i + 8]].flatMap((p) => p.samples.map((s) => s.text))
  const proofs = candidates.map((target) => prove({ source, target }))
  const target = candidates.find((_, k) => proofs[k].valid)
  if (target) lib.add({ source, target })
  if (exact.length) auto.add({ source, target: exact[0] })
  analysis.push({
    source,
    candidates,
    proofs,
    exact,
    barriers: states.filter((s) => s.barrier > 0).length,
  })
  for (let j = 0; j < 4; j++) {
    const input = j % 2 ? '(' + source + ')-y' : '(' + source + ')+x'
    const x = (j + i) % 4,
      y = (j * 3 + Math.floor(i / 2)) % 4
    const learned = lib.apply(input),
      rule = auto.apply(input)
    tasks.push({ i, j, x, y, input, learned, rule })
  }
}
const data = { programs, analysis, tasks }
if (process.argv.includes('--replay')) {
  const archived = JSON.parse(readFileSync(new URL('plan.json', import.meta.url)))
  if (JSON.stringify(archived) !== JSON.stringify(data)) throw Error('Plan mismatch')
} else writeFileSync(new URL('plan.json', import.meta.url), JSON.stringify(data))
console.log(
  analysis.map((a) => [a.source, a.proofs.map((p) => +p.valid), a.exact.length, a.barriers]),
)
