import { fail, type Program } from './types.ts'

export function scalarDomain(p: Program) {
  return p.format === 'tensorscript/4' ? p.domain : 'Int'
}

// Whole numbers stay on the bigint fast path. Fractions have positive,
// coprime denominators greater than one, so zero always compares equal to 0n.
class Fraction {
  readonly n: bigint
  readonly d: bigint
  constructor(n: bigint, d: bigint) {
    this.n = n
    this.d = d
  }
  toString() {
    return this.n + '/' + this.d
  }
}
export type Exact = bigint | Fraction
export const numerator = (x: Exact) => (typeof x === 'bigint' ? x : x.n)
const denominator = (x: Exact) => (typeof x === 'bigint' ? 1n : x.d)
function reduce(n: bigint, d: bigint): Exact {
  if (!d) throw Error('Zero denominator.')
  if (d < 0n) {
    n = -n
    d = -d
  }
  if (d === 1n) return n
  let a = n < 0n ? -n : n,
    b = d
  while (b) {
    const r = a % b
    a = b
    b = r
  }
  if (a === d) return n / d
  // Bound transient denominator growth inside large contractions.
  if (d.toString().length > 8192)
    throw Error('Intermediate rational denominator exceeds the work limit.')
  return new Fraction(n / a, d / a)
}
export function exact(text: string): Exact {
  const [n, d] = text.split('/')
  return d === undefined ? BigInt(n) : reduce(BigInt(n), BigInt(d))
}
export function rationalLiteral(text: string, line: number) {
  if (!/^[+-]?\d{1,12}(?:\/[+-]?\d{1,12})?$/.test(text))
    fail(line, 'Use an integer or n/d with at most 12 digits in each part.')
  if (text.includes('/') && !BigInt(text.split('/')[1])) fail(line, 'Zero denominator.')
  return String(exact(text))
}
export function plus(x: Exact, y: Exact): Exact {
  if (typeof x === 'bigint' && typeof y === 'bigint') return x + y
  const a = denominator(x),
    b = denominator(y)
  return reduce(numerator(x) * b + numerator(y) * a, a * b)
}
export function times(x: Exact, y: Exact): Exact {
  if (typeof x === 'bigint' && typeof y === 'bigint') return x * y
  return reduce(numerator(x) * numerator(y), denominator(x) * denominator(y))
}
export function divide(x: Exact, y: Exact, line: number): Exact {
  if (y === 0n) fail(line, 'Division by zero.')
  return reduce(numerator(x) * denominator(y), denominator(x) * numerator(y))
}
const bound = 10n ** 256n
export function oversized(x: Exact) {
  const n = numerator(x)
  return n >= bound || n <= -bound || denominator(x) >= bound
}
