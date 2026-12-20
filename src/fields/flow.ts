// Rotational S³ in a normalized arclength coordinate x. a dx is arclength.
// All arrays include the two poles. Units are set by initial pole distance π.
export type Profile = {
  s: number[]
  r: number[]
  radial: number[]
  tangent: number[]
  time: number
}
export function flow(source: string) {
  const raw = source.replace(/#[^\n]*/g, '').trim()
  const resume = /\n\s*branches\s*=\s*continueFlow\(caps\)$/.test(raw)
  const body = resume ? raw.slice(0, raw.lastIndexOf('branches')).trim() : raw
  const cut = /\n\s*caps\s*=\s*surgery\(flow\)$/.test(body)
  const m = /^flow\s*=\s*neckpinch\(\s*(0(?:\.\d+)?)\s*,\s*(64|128|256)\s*\)$/.exec(
    cut ? body.slice(0, body.lastIndexOf('caps')).trim() : body,
  )
  if (!m || (+m[1] !== 0 && (+m[1] < 0.76 || +m[1] > 0.85)))
    throw Error(
      'Use flow = neckpinch(0.8, 128) with depth 0 (round) or 0.76–0.85 and 64, 128 or 256 intervals.',
    )
  const depth = +m[1],
    n = +m[2],
    mid = n / 2,
    h = Math.PI / n
  const r = Array.from({ length: n + 1 }, (_, i) => {
    const u = Math.sin(i * h)
    return u * (1 - depth * u * u)
  })
  r[n] = 0
  if (resume && !cut) throw Error('continueFlow needs caps = surgery(flow).')
  const frames = evolve(r, Math.PI, depth)
  const caps = cut ? surgery(frames.at(-1)!) : undefined
  const branches = resume ? caps!.map((side) => restart(side, Math.max(128, n))) : undefined
  return { depth, mid, frames, caps, branches }
}
function evolve(r: number[], length: number, depth?: number) {
  const n = r.length - 1,
    mid = n / 2,
    h = Math.PI / n
  const radial = r.map(() => 0),
    tangent = radial.slice()
  const frames: Profile[] = []
  let time = 0,
    scale = length / Math.PI
  const stop = r[mid] * 0.24
  for (let step = 0; step < 60000; step++) {
    const spacing = h * scale
    for (let i = 1; i < n; i++) {
      const rs = (r[i + 1] - r[i - 1]) / (2 * spacing),
        rss = (r[i + 1] - 2 * r[i] + r[i - 1]) / (spacing * spacing)
      radial[i] = -rss / r[i]
      tangent[i] = (1 - rs * rs) / (r[i] * r[i])
    }
    for (const i of [0, n]) radial[i] = tangent[i] = radial[i === 0 ? 1 : n - 1]
    if (!(spacing > 0 && r.every((x, i) => i === 0 || i === n || (x > 0 && Number.isFinite(x)))))
      throw Error('Flow left the positive metric range.')
    if (!radial.every(Number.isFinite) || !tangent.every(Number.isFinite))
      throw Error('Nonfinite curvature.')
    const done = depth === undefined ? time >= 0.012 : r[mid] <= stop
    if (
      !frames.length ||
      done ||
      (depth === undefined
        ? time >= frames.length * 0.00012
        : r[mid] <= frames[frames.length - 1].r[mid] - 0.006 * (1 - depth))
    ) {
      const s = r.map(() => 0)
      for (let i = 1; i <= n; i++) s[i] = s[i - 1] + spacing
      frames.push({
        s: s.map((x) => x - s[mid]),
        r: r.slice(),
        radial: radial.slice(),
        tangent: tangent.slice(),
        time,
      })
    }
    if (done) return frames
    const dt = Math.min(0.16 * spacing * spacing, depth === undefined ? 0.012 - time : Infinity)
    // Integrate the change of arclength, compensating for motion of the grid.
    const drift = r.map(() => 0)
    for (let i = 1; i <= n; i++) drift[i] = drift[i - 1] - spacing * (radial[i - 1] + radial[i])
    const velocity = r.map((v, i) =>
      i === 0 || i === n
        ? 0
        : -v * (radial[i] + tangent[i]) +
          ((r[i + 1] - r[i - 1]) / (2 * spacing)) * ((i / n) * drift[n] - drift[i]),
    )
    for (let i = 1; i < n; i++) r[i] += dt * velocity[i]
    scale += (dt * drift[n]) / Math.PI
    for (const k of [1, 2]) {
      const u = k / 3
      for (const end of [0, n]) {
        const dir = end ? -1 : 1
        r[end + dir * k] = k * h * scale + u ** 3 * (r[end + dir * 3] - 3 * h * scale)
      }
    }
    time += dt
  }
  throw Error('Flow exceeded step budget.')
}

// Match the estimated second derivative at the join at a reflection plane, without curvature estimates.
export function surgery(f: Profile) {
  const i = (f.r.length - 1) / 2,
    b = f.r[i]
  if (!(b > 0 && b < f.r[i - 1] && b < f.r[i + 1]))
    throw Error('Surgery requires a positive central neck.')
  const left = f.r.slice(0, i + 1).map((v, j) => [f.s[j], v])
  for (let k = 1; k <= 24; k++) {
    const angle = (k * Math.PI) / 48
    left.push([b * angle, k === 24 ? 0 : capRadius(b, f.radial[i], angle)])
  }
  return [left, left.map(([x, y]) => [-x, y]).reverse()]
}

export function capRadius(b: number, k: number, angle: number) {
  const c = Math.cos(angle)
  return b * (c + 0.5 * (1 - k * b * b) * Math.sin(angle) ** 2 * c ** 3)
}
// Resample the two unequal mesh regions on one arclength grid.
function restart(side: number[][], n: number) {
  const start = side[0][0],
    length = side.at(-1)![0] - start
  let j = 0
  const r = Array.from({ length: n + 1 }, (_, i) => {
    if (i === 0 || i === n) return 0
    const x = start + (length * i) / n
    while (side[j + 1][0] < x) j++
    const [a, u] = side[j],
      [b, v] = side[j + 1]
    return u + ((v - u) * (x - a)) / (b - a)
  })
  return evolve(r, length)
}
