import { factors } from './language/runtime.ts'
import { dimensions, literal, type Node, evaluate, readProgram, type Program } from './core.ts'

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

export const pullbackExample = `# The same scalar, computed along two routes
space V = 2
space W = 3
A : V -> W = matrix(1,2, 0,1, -1,3)
x : V = vector(2,1)
f : W* = covector(3,-2,1)
y = A[^i,_j] x[^j]
g = f[_i] A[^i,_j]
left = pair(f,y)
right = pair(g,x)
assert left = right`

// Embed smaller matrices into the top-left corner. Unused coordinates vanish.
function embed(p: Program, n: Node) {
  const [rows, cols] = dimensions(p, n)
  if (rows > 3 || cols > 3)
    throw Error('Line ' + n.line + ' needs more than three coordinates. Use the exact trace.')
  const height = n.kind === 'map' || n.kind === 'vector' ? 3 : 1
  const width = n.kind === 'map' || n.kind === 'covector' ? 3 : 1
  return Array.from({ length: height * width }, (_, i) => {
    const r = Math.floor(i / width),
      c = i % width
    return r < rows && c < cols ? n.args[r * cols + c] : '0'
  })
}

export function workbench(input: Program): string {
  const p = readProgram(input),
    { values } = evaluate(p),
    names = new Map<string, string>()
  if (p.nodes.some((n) => ['det', 'minor', 'adjugate'].includes(n.op)))
    throw Error('Minors require the exact evaluator.')
  if (p.format === 'tensorscript/4' && p.domain === 'Rat')
    throw Error('Rational programs require the exact evaluator.')
  if (p.nodes.some((n) => n.op === 'ord' || n.op === 'primePart'))
    throw Error('Local arithmetic stays in the exact inspector.')
  if (p.nodes.some((n) => n.wire || n.kind === 'tensor' || n.op === 'tensor'))
    throw Error('Use the exact tensor inspector or send a selected tensor to a sheet.')
  const lines: string[] = []
  for (const [i, n] of p.nodes.entries()) {
    if (n.op === 'copy') {
      names.set(n.name, names.get(n.args[0])!)
      continue
    }
    const name = 'T' + (i + 1) + '_' + n.name.slice(0, 20).replace(/[^A-Za-z0-9_]/g, '_')
    function safe(x: bigint) {
      if (x > BigInt(Number.MAX_SAFE_INTEGER) || x < -BigInt(Number.MAX_SAFE_INTEGER))
        throw Error(
          'Line ' +
            n.line +
            ': integer exceeds the exact Workbench range. Keep this calculation in TensorScript.',
        )
    }
    for (const value of values[n.name]) safe(BigInt(value))
    let op: string = n.op
    const args = literal(n.op) ? embed(p, n) : n.args.map((a) => names.get(a)!)
    // A safe final sum can conceal rounding in an intermediate product.
    if (['apply', 'compose', 'pair', 'pull', 'outer'].includes(op)) {
      const [a, b] = n.args.map((k) => values[k].map((v) => BigInt(v)))
      const [rows, cols] = dimensions(p, n)
      const inner = a.length / rows
      for (let j = 0; j < rows * cols; j++) {
        let bound = 0n
        for (const [u, v] of factors(j, cols, inner)) {
          const term = a[u] * b[v]
          bound += term < 0n ? -term : term
        }
        safe(bound)
      }
    }
    if (op === 'trace') {
      const a = values[n.args[0]],
        size = Math.sqrt(a.length)
      let sum = 0n
      for (let j = 0; j < size; j++) {
        sum += BigInt(a[j * size + j])
        safe(sum)
      }
    }
    if (op === 'pull') args.reverse()
    if (op === 'add' || op === 'sub') {
      if (n.kind === 'map') op = op === 'add' ? 'plus' : 'minus'
      else if (n.kind === 'scalar') op = op === 'add' ? 'scalarPlus' : 'scalarMinus'
      else if (n.kind === 'vector') {
        if (op === 'sub') {
          const neg = 'Neg' + (i + 1)
          lines.push(neg + ' = scale(-1,' + args[1] + ')')
          args[1] = neg
          op = 'add'
        }
      } else
        throw Error(
          'Workbench sums require maps or vectors. Keep this calculation in TensorScript.',
        )
    }
    lines.push(name + ' = ' + op + '(' + args.join(',') + ')')
    names.set(n.name, name)
  }
  if (lines.length > 48) throw Error('The Workbench accepts at most 48 nodes after translation.')
  return lines.join('\n')
}

export const functionExample = `space V = 2
def bracket(A : V -> V, B : V -> V) : V -> V
  AB = compose(A,B)
  BA = compose(B,A)
  return sub(AB,BA)
end

def cycle(X : V -> V, Y : V -> V, Z : V -> V) : V -> V
  inner = bracket(Y,Z)
  outerBracket = bracket(X,inner)
  return outerBracket
end

A : V -> V = matrix(1,2,0,1)
B : V -> V = matrix(0,-1,1,0)
C : V -> V = matrix(2,0,1,3)
first = cycle(A,B,C)
second = cycle(B,C,A)
third = cycle(C,A,B)
both = add(first,second)
J = add(both,third)
zero : V -> V = matrix(0,0,0,0)
assert J = zero`
