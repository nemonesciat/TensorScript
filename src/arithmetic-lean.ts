import { integralModule } from './arithmetic.ts'
// Remove textual signs and leading zeros before emitting closed Lean integer terms.
export function moduleLean(rows: string[][]) {
  const g = integralModule(rows)
  const lines = [
    '-- Concrete integer matrix witnesses. No claims about the parser or classification theorem.',
  ]
  const unit = (n: number) =>
    Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => String(Number(i === j))),
    )
  const product = (a: string[][], b: string[][]) =>
    a.map((r) =>
      b[0].map((_, j) => String(r.reduce((s, v, i) => s + BigInt(v) * BigInt(b[i][j]), 0n))),
    )
  function check(tag: string, a: string[][], b: string[][], expected: string[][]) {
    a.forEach((row, i) =>
      expected[i].forEach((v, j) => {
        const terms = row
          .map((x, l) => '(' + BigInt(x) + ') * (' + BigInt(b[l][j]) + ')')
          .join(' + ')
        lines.push(
          'theorem ' +
            tag +
            '_' +
            i +
            '_' +
            j +
            ' : (' +
            terms +
            ' : Int) = (' +
            BigInt(v) +
            ') := by decide',
        )
      }),
    )
  }
  const middle = product(g.left, g.matrix)
  check('leftInverse', g.left, g.leftInverse, unit(g.left.length))
  check('rightInverse', g.right, g.rightInverse, unit(g.right.length))
  check('leftProduct', g.left, g.matrix, middle)
  check('smith', middle, g.right, g.smith)
  check('latticeInverse', g.hermiteChange, g.hermiteInverse, unit(g.hermiteChange.length))
  check('hermite', g.matrix, g.hermiteChange, g.hermite)
  return lines.join('\n') + '\n'
}
