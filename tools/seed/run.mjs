import { readFileSync } from 'node:fs'
import { compileSeed } from '../../src/seed.ts'
try {
  console.log(JSON.stringify(compileSeed(JSON.parse(readFileSync(0, 'utf8')))))
} catch (e) {
  console.error(e.message)
  process.exitCode = 1
}
