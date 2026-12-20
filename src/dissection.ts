import { compile, evaluate } from './core.ts'

// Emit ordinary Einstein expressions. Multiplying both projections by d = uᵀu
// keeps the entire certificate in the integer fragment, even for oblique u.
export function dissectionSource(
  sizes: number[],
  components: number[],
  slot: number,
  direction: number[],
) {
  if (
    sizes.length < 2 ||
    sizes.length > 8 ||
    sizes.some((n) => !Number.isInteger(n) || n < 1 || n > 8)
  )
    throw Error('Exact export needs 2–8 slots of dimensions 1–8.')
  if (
    !Number.isInteger(slot) ||
    slot < 1 ||
    slot > sizes.length ||
    direction.length !== sizes[slot - 1]
  )
    throw Error('Select a slot and matching direction.')
  if (components.length !== sizes.reduce((x, y) => x * y, 1) || components.length > 16384)
    throw Error('Check the sheet shape and component budget.')
  if (!components.every(Number.isSafeInteger) || !direction.every(Number.isSafeInteger))
    throw Error(
      'Exact export requires integer components and an integer direction. No rounding is applied.',
    )
  const u = direction.map((x) => BigInt(x))
  const d = u.reduce((s, x) => s + x * x, 0n)
  if (!d) throw Error('Choose a nonzero direction.')
  const spaces = sizes.map((_, i) => 'V' + (i + 1))
  const V = spaces[slot - 1]
  const indices = spaces.map((_, i) => '_i' + (i + 1))
  const input = indices.slice()
  input[slot - 1] = '_k'
  const contract = (map: string, tensor: string) =>
    map + '[^k,' + indices[slot - 1] + '] ' + tensor + '[' + input + '] -> ' + indices
  const scale = (tensor: string) => 'd[] ' + tensor + '[' + indices + '] -> ' + indices
  const matrix = (other: boolean) =>
    u.flatMap((x, i) => u.map((y, j) => (other ? (i === j ? d : 0n) - x * y : x * y)))
  const source =
    [
      '# Euclidean slot ' +
        slot +
        ' along (' +
        direction +
        '). Each slot uses a separate Cartesian space.',
      '# Along and Across are numerators. Divide each by d to obtain the projections.',
      ...spaces.map((s, i) => 'space ' + s + ' = ' + sizes[i]),
      'T : [' + spaces.map((x) => x + '*').join(' ') + '] = tensor(' + components + ')',
      'd = scalar(' + d + ')',
      'L : ' + V + ' -> ' + V + ' = matrix(' + matrix(false) + ')',
      'C : ' + V + ' -> ' + V + ' = matrix(' + matrix(true) + ')',
      'Along = ' + contract('L', 'T'),
      'Across = ' + contract('C', 'T'),
      'Total = add(Along,Across)',
      'Scaled = ' + scale('T'),
      'assert Total = Scaled',
      'Repeat = ' + contract('L', 'Along'),
      'Target = ' + scale('Along'),
      'assert Repeat = Target',
      'Mixed = ' + contract('L', 'Across'),
      'Zero = sub(T,T)',
      'assert Mixed = Zero',
      'Overlap = compose(L,C)',
      'Null = sub(L,L)',
      'assert Overlap = Null',
    ].join('\n') + '\n'
  const result = evaluate(compile(source))
  if (!result.checks.every(Boolean)) throw Error('The slot calculation failed an exact check.')
  return source
}
