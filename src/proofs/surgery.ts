import type { flow, Profile } from '../fields/flow.ts'

type Run = ReturnType<typeof flow>
function sampled(f: Profile) {
  return Array.from({ length: 17 }, (_, i) => Math.round(1e6 * f.r[(i * (f.r.length - 1)) / 16]))
}
function evidence(run: Run) {
  if (!run.branches || !run.caps) throw Error('Run branches = continueFlow(caps) first.')
  return run.branches.map((frames) => {
    const first = frames[0],
      last = frames.at(-1)!
    return {
      initial: sampled(first),
      final: sampled(last),
      elapsed: last.time,
      peak: Math.max(...last.r),
    }
  })
}
export function surgeryTrace(run: Run) {
  const [left, right] = evidence(run)
  const f = run.frames.at(-1)!,
    i = run.mid
  const match = left.final.every((x, j) => x === right.final[16 - j])
  return [
    {
      id: 'root',
      parents: [],
      status: 'model',
      detail: 'Rotational S³ · both endpoint spheres collapse to poles.',
    },
    {
      id: 'neck',
      parents: ['root'],
      status: 'numerical',
      detail:
        'At t = ' +
        f.time.toFixed(6) +
        ', the central radius is ' +
        f.r[i].toFixed(6) +
        '. A sampled minimum does not certify a canonical neck.',
    },
    {
      id: 'cut',
      parents: ['neck'],
      status: 'construction',
      detail:
        'Split at the reflection sphere. Cap radius, slope and second derivative match the estimated central data. Smooth surgery estimates remain open.',
    },
    ...[left, right].map((side, j) => ({
      id: j ? 'right' : 'left',
      parents: ['cut'],
      status: 'numerical',
      detail:
        'After Δt = ' +
        side.elapsed +
        ', peak radius = ' +
        side.peak.toFixed(6) +
        '. Finite continuation supplies no extinction theorem.',
    })),
    {
      id: 'mirror',
      parents: ['left', 'right'],
      status: match ? 'finite agreement' : 'mismatch',
      detail:
        'Compare 17 final radii in opposite order, rounded to millionths. Check the exported integers separately with Lean.',
    },
    {
      id: 'rejoin',
      parents: ['left', 'right', 'cut'],
      status: 'conditional',
      detail:
        'Recover the parent as the connected sum of the capped pieces. The Lean implication assumes the gluing rule and both sphere claims. Matching radii cannot discharge these obligations.',
    },
  ]
}
export function surgeryLean(run: Run) {
  const [l, r] = evidence(run)
  const list = (a: number[]) => '[' + a.join(', ') + ']'
  return `-- TensorScript · sampled radii in millionths. No PDE or topology assumed by the sample tests.
namespace Surgery
def left : List Nat := ${list(l.final)}
def right : List Nat := ${list(r.final)}
theorem mirror : left = right.reverse := by decide
theorem leftCenterShrinks : ${l.final[8]} < (${l.initial[8]} : Nat) := by decide
theorem rightCenterShrinks : ${r.final[8]} < (${r.initial[8]} : Nat) := by decide

-- Logical dependency only. No geometric premises are proved here.
theorem reconstruct (LeftSphere RightSphere ParentSphere : Prop)
    (glue : LeftSphere → RightSphere → ParentSphere)
    (hl : LeftSphere) (hr : RightSphere) : ParentSphere := glue hl hr
end Surgery
`
}
