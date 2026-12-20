import { inspectStep, type State } from './feedback.ts'
import { square, type Stamp } from './atlas.ts'
import type { Located } from './diagram.ts'

export type Evolution = {
  source: string
  state: State
  next: State
  turn: number
  signal: number
  strength: number
}
// A chart-dependent experiment driven by the autonomous Paper XIV system.
// Read two adjacent components in the final slot, holding other indices fixed.
export function metricStep(t: Located, marks: Stamp[], state: State, controls: number[]) {
  const [b, gain, retention, radius, offset = 1] = controls
  if (
    (controls.length !== 4 && controls.length !== 5) ||
    !controls.every(Number.isFinite) ||
    !Number.isSafeInteger(b) ||
    (b !== 0 && b < 4) ||
    Math.abs(gain) > 0.6 ||
    retention < 0 ||
    retention > 1 ||
    radius < 0.2 ||
    radius > 1
  )
    throw Error('Use b = 0 or an integer ≥ 4, gain within ±0.6, retention 0–1 and radius 0.2–1.')
  if (![state.t, state.x, state.y].every(Number.isFinite) || Math.hypot(state.x, state.y) > 1.5)
    throw Error('Use a finite angle and memory of modulus at most 1.5.')
  const width = t.slots.at(-1)?.frame.coordinates.length
  if (
    !width ||
    !Number.isInteger(offset) ||
    offset < 1 ||
    offset >= t.data.length ||
    (offset - 1) % width !== 0
  )
    throw Error('Choose the one-based start of a final-slot row with at least two components.')
  square(t.site.point)
  const { turn, next } = inspectStep(state, b)
  const norm = Math.hypot(...t.data)
  if (!Number.isFinite(norm)) throw Error('Tensor norm overflow.')
  const signal = norm
    ? Math.max(
        -1,
        Math.min(
          1,
          (t.data[offset - 1] / norm) * Math.cos(state.t) +
            (t.data[offset] / norm) * Math.sin(state.t),
        ),
      )
    : 0
  const strength = gain * signal
  const faded = marks
    .map(([x, y, r, h]): Stamp => [x, y, r, h * retention])
    .filter((m) => m[3] !== 0)
  if (strength !== 0) faded.push([...t.site.point, radius, strength])
  return {
    stamps: faded.slice(-5),
    evolution: { source: t.name, state, next, turn, signal, strength },
  }
}
