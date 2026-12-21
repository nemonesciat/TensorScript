// Numerical observations in a declared Cartesian frame. Scene transforms are excluded.
export type WorldTensor = {
  name: string
  frame: 'euclidean3'
  kind: 'vector' | 'map' | 'bilinear'
  values: number[]
  bindAxis?: number
}
function components(a: number[], size: number) {
  if (!Array.isArray(a) || a.length !== size || !Array.from(a).every(Number.isFinite))
    throw Error('Expected ' + size + ' finite Cartesian components.')
}
export function worldSample(t: WorldTensor, input: number[]) {
  if (
    t?.frame !== 'euclidean3' ||
    typeof t.name !== 'string' ||
    !t.name.trim() ||
    t.name.length > 256
  )
    throw Error('Specify a name and euclidean3 frame.')
  if (t.kind !== 'vector' && t.kind !== 'map' && t.kind !== 'bilinear')
    throw Error('Expected vector, map or bilinear.')
  const a = t.values
  components(a, t.kind === 'vector' ? 3 : t.kind === 'map' ? 9 : 27)
  components(input, 3)
  let matrix: number[] | null = null
  if (t.kind === 'bilinear') {
    const axis = t.bindAxis
    if (axis !== 1 && axis !== 2 && axis !== 3) throw Error('Choose the first input e₁, e₂ or e₃.')
    // Row i of the induced map is row axis of the i-th output slice.
    matrix = [0, 9, 18].flatMap((i) => a.slice(i + 3 * (axis - 1), i + 3 * axis))
  } else {
    if (t.bindAxis !== undefined) throw Error('Only a bilinear tensor takes a bound axis.')
    if (t.kind === 'map') matrix = a.slice()
  }
  const output = matrix
    ? [0, 3, 6].map(
        (i) => matrix![i] * input[0] + matrix![i + 1] * input[1] + matrix![i + 2] * input[2],
      )
    : a.slice()
  const length = Math.hypot(...output)
  if (!Number.isFinite(length)) throw Error('Output exceeds the numerical range.')
  return { name: t.name, kind: t.kind, bindAxis: t.bindAxis, matrix, output, length }
}
export type WorldInputs = {
  format: 'tensorscript/world/1'
  input: number[]
  objects: WorldTensor[]
}
export function worldResults(batch: WorldInputs) {
  if (
    batch?.format !== 'tensorscript/world/1' ||
    !Array.isArray(batch.objects) ||
    batch.objects.length > 24
  )
    throw Error('Expected a world with at most 24 objects.')
  components(batch.input, 3)
  return batch.objects.map((t) => worldSample(t, batch.input))
}
