import { fail } from './types.ts'

export function local(x: bigint, p: bigint, line: number) {
  if (![2n, 3n, 5n, 7n].includes(p)) fail(line, 'Choose a supported prime 2, 3, 5 or 7.')
  if (x === 0n) fail(line, 'Zero has infinite valuation. Use a nonzero integer.')
  let e = 0n
  while (x % p === 0n) {
    x /= p
    e++
  }
  return { ord: e, primePart: p ** e }
}
