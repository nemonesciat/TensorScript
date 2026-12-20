export const tau = 2 * Math.PI
export const delta = (t: number, x: number, y: number, b: number) =>
  b ? 2 * Math.atan((x * Math.cos(t) + y * Math.sin(t)) / b) : 0
export function step({ t, x, y }: State, b = 16) {
  return {
    t: (3 * t + delta(t, x, y, b)) % tau,
    x: Math.cos(t) + x / 4,
    y: Math.sin(t) + y / 4,
  }
}
export const arc = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))

// Paper XIV §3. Index j is depth into the past, h[0] is fixed to zero.
// Digits are read newest first. The unshown tail uses branch zero.
export function fiber(t: number, word: string, b = 16, N = 22, sweeps = 21) {
  const angles = [t],
    h = new Float64Array(N + 1),
    d = new Float64Array(N + 1)
  for (let j = 1; j <= N; j++) angles.push((angles[j - 1] + tau * Number(word[j - 1] ?? 0)) / 3)
  let x = 0,
    y = 0,
    residual = 0
  for (let n = 0; n <= sweeps; n++) {
    x = 0
    y = 0
    residual = 0
    for (let j = N; j > 0; j--) {
      const a = angles[j] + h[j],
        c = Math.cos(a),
        s = Math.sin(a)
      d[j] = b ? 2 * Math.atan((x * c + y * s) / b) : 0
      x = c + x / 4
      y = s + y / 4
    }
    for (let j = N; j > 0; j--) {
      const next = (h[j - 1] - d[j]) / 3
      residual = Math.max(residual, Math.abs(next - h[j]))
      if (n !== sweeps) h[j] = next
    }
  }
  return { t, x, y, word, residual }
}
export function slice(t: number, b: number, depth: number) {
  if (!Number.isInteger(depth) || depth < 1 || depth > 6) throw Error('Use 1–6 digits.')
  return Array.from({ length: 3 ** depth }, (_, i) =>
    fiber(t, i.toString(3).padStart(depth, '0'), b),
  )
}
export function compare(a: State, b: State, k: number, base: number) {
  if (!Number.isInteger(k) || k < 0 || k > 32) throw Error('Use 0–32 steps.')
  for (let i = 0; i < k; i++) {
    a = step(a, base)
    b = step(b, base)
  }
  return { a, b, gap: arc(a.t, b.t) }
}
export type State = { t: number; x: number; y: number }
// Coordinates are radians, real memory, imaginary memory. Zero selects XIII.
export function inspectStep(state: State, b = 16) {
  const { t, x, y } = state,
    c = Math.cos(t),
    s = Math.sin(t)
  const parallel = x * c + y * s,
    transverse = y * c - x * s
  const gain = b ? (2 * b) / (b * b + parallel * parallel) : 0
  return {
    state,
    parallel,
    transverse,
    gain,
    turn: delta(t, x, y, b),
    next: step(state, b),
    jacobian: [3 + gain * transverse, gain * c, gain * s, -s, 0.25, 0, c, 0, 0.25],
  }
}

export function sampledLift(template: string, { t, x, y }: State, b: number) {
  if (!Number.isSafeInteger(b) || b < 4)
    throw Error('The integer lift requires XIV with integral b ≥ 4.')
  function complex(u: number, v: number) {
    const a = Math.round(1e6 * u),
      c = Math.round(1e6 * v)
    return 'matrix(' + [a, -c, c, a] + ')'
  }
  return (
    '# Rounded ray at scale 1000000. Exact arithmetic starts after rounding.\n' +
    template
      .split('# These two')[0]
      .replace('Z : V -> V = matrix(1,0,0,1)', 'Z : V -> V = ' + complex(Math.cos(t), Math.sin(t)))
      .replace('Y : V -> V = matrix(1,0,0,1)', 'Y : V -> V = ' + complex(x, y))
      .replace('b = scalar(16)', 'b = scalar(' + b + ')')
  )
}
