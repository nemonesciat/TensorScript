import { type Frame, type Tensor, sameFrame, tensor } from './slots.ts'
import { product2 } from './holonomy.ts'
import type { UV } from './paths.ts'

export type Stamp = [number, number, number, number]
export const edges = ['E', 'N', 'W', 'S'] as const
export type Edge = (typeof edges)[number]
const normals: Record<Edge, UV> = { E: [1, 0], N: [0, 1], W: [-1, 0], S: [0, -1] }
export function boundary(edge: Edge, t: number): UV {
  if (!edges.includes(edge) || !Number.isFinite(t) || Math.abs(t) >= 1)
    throw Error('Cross an edge away from its corners.')
  const [x, y] = normals[edge]
  return [x + t * Math.abs(y), y + t * Math.abs(x)]
}
// t increases with the unfixed coordinate, independent of boundary orientation.
export function seam(
  from: Frame,
  to: Frame,
  end: number[],
  start: number[],
  exit: Edge,
  entry: Edge,
  sign: number,
) {
  if (
    from.coordinates.length !== 2 ||
    to.coordinates.length !== 2 ||
    !edges.includes(exit) ||
    !edges.includes(entry) ||
    ![1, -1].includes(sign)
  )
    throw Error('Use square edges E,N,W,S and parameter sign 1 or -1.')
  const a = normals[exit],
    b = normals[entry],
    t = end[a[0] ? 1 : 0]
  const match = (p: number[], q: UV) =>
    p.length === 2 && q.every((v, i) => Math.abs(v - p[i]) < 1e-10)
  if (!match(end, boundary(exit, t)) || !match(start, boundary(entry, t * sign)))
    throw Error('The two path endpoints do not match the seam.')
  // Send outward normal to inward normal and unit tangent to signed tangent.
  const data = b.flatMap((n, i) => a.map((m, j) => -n * m + sign * Math.abs(b[1 - i] * a[1 - j])))
  return tensor(
    [
      { frame: to, dual: false },
      { frame: from, dual: true },
    ],
    data,
  )
}
export function compose2(after: Tensor, before: Tensor) {
  for (const m of [after, before])
    if (
      m.unit !== '1' ||
      m.slots.length !== 2 ||
      m.slots[0].dual ||
      !m.slots[1].dual ||
      m.slots.some((s) => s.frame.coordinates.length !== 2)
    )
      throw Error('Expected two dimensionless 2D maps.')
  if (!sameFrame(before.slots[0].frame, after.slots[1].frame))
    throw Error('Intermediate frames do not match.')
  return tensor([after.slots[0], before.slots[1]], product2(after.data, before.data))
}
export function square(point: number[]) {
  if (point.length !== 2 || point.some((x) => !Number.isFinite(x) || Math.abs(x) > 1))
    throw Error('Stay inside the square [−1,1]².')
}
export function paintScale([u, v]: UV, stamps: Stamp[]) {
  const envelope = ((1 - u * u) * (1 - v * v)) ** 3
  return Math.exp(
    envelope *
      stamps.reduce(
        (sum, [x, y, r, h]) => sum + h * Math.exp(-((u - x) ** 2 + (v - y) ** 2) / (r * r)),
        0,
      ),
  )
}
export function painted(frame: Frame, point: number[], stamps: number[][]) {
  square(point)
  if (frame.coordinates.length !== 2 || stamps.length > 5)
    throw Error('Use a 2D frame with at most five stamps.')
  const [u, v] = frame.coordinates
  const terms = stamps.map((row) => {
    const [x, y, r, h] = row
    square([x, y])
    if (
      row.length !== 4 ||
      !Number.isFinite(r) ||
      !Number.isFinite(h) ||
      r < 0.2 ||
      r > 1 ||
      Math.abs(h) > 0.6
    )
      throw Error('Use x,y,radius,strength with radius 0.2–1 and strength within ±0.6.')
    return (
      '(' + h + ')*exp((-1)*((' + u + '-(' + x + '))^2+(' + v + '-(' + y + '))^2)/(' + r + '^2))'
    )
  })
  // The log length factor and its first two derivatives vanish on every edge.
  const g = terms.length
    ? 'exp(2*((1-' + u + '^2)*(1-' + v + '^2))^3*(' + terms.join('+') + '))'
    : '1'
  return { frame, point, formulas: [g, '0', '0', g] }
}
