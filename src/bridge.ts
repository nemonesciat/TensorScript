import { evaluate, readProgram, type Program } from './core.ts'

export const example = `# Does (A + B)x equal Ax + Bx?
A = matrix(1,2,0, 0,1,0, 0,0,1)
B = matrix(0,-1,0, 1,0,0, 0,0,2)
x = vector(1,2,3)
sum = add(A,B)
left = apply(sum,x)
Ax = apply(A,x)
Bx = apply(B,x)
right = add(Ax,Bx)
assert left = right`

// Preserve numeric meaning when crossing from BigInt to a binary64 Workbench.
// A small final result alone cannot rule out cancellation after rounding.
export function workbench(input: Program): string {
  const program = readProgram(input)
  const { values } = evaluate(program)
  const names = new Map<string, string>()
  const lines: string[] = []
  const max = BigInt(Number.MAX_SAFE_INTEGER)
  for (const [i, n] of program.nodes.entries()) {
    const name = 'T' + (i + 1) + '_' + n.name.slice(0, 20)
    function safe(x: bigint) {
      if (x > max || x < -max)
        throw Error(
          'Line ' +
            n.line +
            ': integer exceeds the exact Workbench range. Keep this calculation in TensorScript.',
        )
    }
    for (const value of values[n.name]) safe(BigInt(value))
    let op: string = n.op
    const literal = op === 'matrix' || op === 'vector'
    const args = literal ? n.args.slice() : n.args.map((a) => names.get(a)!)
    if (op === 'apply' || op === 'compose') {
      const [a, b] = n.args.map((k) => values[k].map((v) => BigInt(v)))
      const cols = op === 'compose' ? 3 : 1
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < cols; c++) {
          let bound = 0n
          for (let k = 0; k < 3; k++) {
            const term = a[3 * r + k] * b[cols * k + c]
            bound += term < 0n ? -term : term
          }
          safe(bound)
        }
    }
    if (op === 'add' && n.kind === 'map') op = 'plus'
    if (op === 'sub') {
      op = 'minus'
      if (n.kind === 'vector') {
        op = 'add'
        const neg = 'Neg' + (i + 1)
        lines.push(neg + ' = scale(-1,' + args[1] + ')')
        args[1] = neg
      }
    }
    lines.push(name + ' = ' + op + '(' + args.join(',') + ')')
    names.set(n.name, name)
  }
  if (lines.length > 48) throw Error('The Workbench accepts at most 48 nodes after translation.')
  return lines.join('\n')
}
