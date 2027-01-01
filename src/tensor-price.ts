import { integralModule } from './arithmetic.ts'

type Terminal = { site: number; matrix: string[][] }
function site(x: number) {
  if (!Number.isInteger(x) || Math.abs(x) > 100)
    throw Error('Use integer line coordinates from -100 through 100')
  return x
}
// Place a single shared hub. Each terminal is charged independently.
export function tensorPrice(input: { terminals: Terminal[]; sites: number[] }) {
  const { terminals, sites } = input
  if (
    !Array.isArray(terminals) ||
    !terminals.length ||
    terminals.length > 16 ||
    !Array.isArray(sites) ||
    !sites.length ||
    sites.length > 32 ||
    new Set(sites).size !== sites.length
  )
    throw Error('Use 1..16 terminals and 1..32 distinct candidate sites')
  const edges = terminals.map((t) => {
    const rank = integralModule(t.matrix).rank
    if (!rank) throw Error('Zero rank has no logarithmic price')
    return { site: site(t.site), rank }
  })
  const scores = sites.map((x) => {
    const distances = edges.map((e) => Math.abs(e.site - site(x)))
    const product = edges.reduce((v, e, j) => v * BigInt(e.rank) ** BigInt(distances[j]), 1n)
    const nats = edges.reduce((v, e, j) => v + distances[j] * Math.log(e.rank), 0)
    return { site: x, distances, product, nats }
  })
  const best = scores.reduce((a, b) => (a.product < b.product ? a : b))
  return {
    edges,
    optimal: scores.filter((s) => s.product === best.product).map((s) => s.site),
    scores: scores.map((s) => ({ ...s, product: s.product.toString() })),
  }
}
