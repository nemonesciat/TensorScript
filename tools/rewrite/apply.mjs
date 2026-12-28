import { readFileSync } from 'node:fs'
import { Library, prove, specialize } from '../../src/rewrite.ts'
const { analysis } = JSON.parse(readFileSync(new URL('plan.json', import.meta.url)))
const lib = new Library()
const rules = []
for (const { source, candidates } of analysis) {
  for (const target of candidates) {
    const law = { source, target }
    const e = lib.add(law)
    if (e.valid && e.saving > 0) {
      rules.push(law)
      break
    }
  }
}
const [expr, x, y] = process.argv.slice(2)
if (!expr) console.log(JSON.stringify(rules))
else if (x !== undefined && y !== undefined) {
  const rule = rules.find((r) => r.source === expr)
  if (!rule) throw Error('Expected an archived source')
  const law = specialize(rule, x, y)
  console.log(JSON.stringify({ law, check: prove(law) }))
} else if (x !== undefined) throw Error('Provide both substitute expressions')
else console.log(JSON.stringify(lib.apply(expr)))
