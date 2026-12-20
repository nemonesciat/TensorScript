import { compile, evaluate } from './core.ts'

function projection(sizes: number[], components: number[], slot: number, direction: number[]) {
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
  return { spaces, indices, contract, scale, matrix, d, V }
}

// Emit ordinary Einstein expressions. Multiplying both projections by d = uᵀu
// keeps the entire certificate in the integer fragment, even for oblique u.
export function dissectionSource(
  sizes: number[],
  components: number[],
  slot: number,
  direction: number[],
) {
  const { spaces, contract, scale, matrix, d, V } = projection(sizes, components, slot, direction)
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

export type ProjectionStep = { slot: number; direction: number[]; part: 'along' | 'across' }

// Compare final outputs on one tensor. Products of denominators can differ,
// so the comparison always uses cross multiplication.
export function compareRoutes(
  sizes: number[],
  components: number[],
  a: ProjectionStep[],
  b: ProjectionStep[],
) {
  if (!a.length && !b.length) throw Error('Choose at least one projection.')
  if (a.length + b.length > 16)
    throw Error('Use at most sixteen enabled projections across both routes.')
  const lines: string[] = []
  function route(prefix: string, steps: ProjectionStep[]) {
    let denominator = 1n,
      name = 'T'
    for (const [i, step] of steps.entries()) {
      if (step.part !== 'along' && step.part !== 'across') throw Error('Choose along or across.')
      const { spaces, contract, matrix, d, V } = projection(
        sizes,
        components,
        step.slot,
        step.direction,
      )
      if (!lines.length)
        lines.push(
          '# Compare two Euclidean projection routes on the supplied tensor.',
          ...spaces.map((s, j) => 'space ' + s + ' = ' + sizes[j]),
          'T : [' + spaces.map((x) => x + '*').join(' ') + '] = tensor(' + components + ')',
        )
      const key = prefix + (i + 1),
        map = key + 'Map'
      lines.push(
        '# ' + step.part + ' slot ' + step.slot + ' direction (' + step.direction + ')',
        map + ' : ' + V + ' -> ' + V + ' = matrix(' + matrix(step.part === 'across') + ')',
        key + ' = ' + contract(map, name),
      )
      name = key
      denominator *= d
    }
    return { name, denominator }
  }
  const left = route('A', a),
    right = route('B', b)
  const free = sizes.map((_, i) => '_i' + (i + 1)).join(',')
  const scale = (factor: string, name: string) =>
    factor + '[] ' + name + '[' + free + '] -> ' + free
  lines.push(
    'dA = scalar(' + left.denominator + ')',
    'dB = scalar(' + right.denominator + ')',
    'Left = ' + scale('dB', left.name),
    'Right = ' + scale('dA', right.name),
    '# Divide Gap by dA times dB to recover the signed difference.',
    'Gap = sub(Left,Right)',
    'assert Left = Right',
  )
  const source = lines.join('\n') + '\n'
  const result = evaluate(compile(source))
  const index = result.values.Gap.findIndex((x) => x !== '0')
  return {
    source,
    equal: result.checks[0],
    index,
    numerator: result.values.Gap[index],
    denominator: String(left.denominator * right.denominator),
  }
}
