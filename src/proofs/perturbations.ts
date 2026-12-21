// A mask adds the same test element to each marked coefficient.
// Rows of the decoder act on readings in the order listed.
type Row = number[]
const bits = (n: number) => n.toString(2).padStart(3, '0')
const nonzero = Array.from({ length: 7 }, (_, i) => bits(i + 1))
const dot = (a: Row, b: Row) => a.reduce((s, x, i) => s + x * b[i], 0)
const cross = (a: Row, b: Row) =>
  a.map((_, i) => {
    const j = (i + 1) % 3,
      k = (i + 2) % 3
    return a[j] * b[k] - a[k] * b[j]
  })
export function design(masks: string[]) {
  if (masks.length !== 3 || masks.some((m) => !nonzero.includes(m)) || new Set(masks).size !== 3)
    throw Error('Select three distinct nonzero three-bit masks.')
  const [a, b, c] = masks.map((m) => m.split('').map(Number))
  const determinant = dot(a, cross(b, c))
  const columns = [cross(b, c), cross(c, a), cross(a, b)]
  const decoder =
    Math.abs(determinant) === 1
      ? a.map((_, i) => columns.map((v) => v[i] * determinant || 0))
      : null
  const hidden =
    nonzero.find((s) => [a, b, c].every((r) => dot(r, s.split('').map(Number)) % 2 === 0)) ?? null
  return { masks, determinant, decoder, hidden }
}

// In M₂(F₂), P = E11 and Q = E12 satisfy [P,Q] = Q.
// Encode aP + bQ as 2a + b. Compute brackets using matrix multiplication.
function mul(a: Row, b: Row) {
  return a.map((_, i) => (a[i & 2] * b[i & 1] + a[(i & 2) + 1] * b[(i & 1) + 2]) % 2)
}
function bracket(a: Row, b: Row) {
  const ab = mul(a, b),
    ba = mul(b, a)
  return ab.map((x, i) => (x + ba[i]) % 2)
}
export function perturbations() {
  const designs = nonzero.flatMap((a, i) =>
    nonzero.slice(i + 1).flatMap((b) => nonzero.filter((c) => c > b).map((c) => design([a, b, c]))),
  )
  const laws = new Map<string, string[]>()
  const t = [1, 0, 0, 0]
  const choices = ['00', '01', '10', '11']
  for (const i of choices)
    for (const j of choices)
      for (const k of choices) {
        const generators = [i, j, k]
        const g = generators.map((s) => [Number(s[0]), Number(s[1]), 0, 0])
        const response = g
          .map((_, p) => {
            const a = g[(p + 1) % 3],
              b = g[(p + 2) % 3]
            const x = bracket(a, bracket(b, t)),
              y = bracket(b, bracket(a, t))
            const value = x.map((v, n) => (v + y[n]) % 2)
            if (value[0] || value[2] || value[3]) throw Error('Outside response line')
            return value[1]
          })
          .join('')
        if (!laws.has(response)) laws.set(response, generators)
      }
  return {
    format: 'tensorscript/perturbations/1',
    designs,
    witnesses: Array.from(laws, ([response, generators]) => ({ response, generators })),
  }
}
