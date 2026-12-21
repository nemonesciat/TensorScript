// Sparse integer polynomials. Pack the exponents as base-33 digits, one per
// coordinate. The total degree check precedes addition of keys, so no carry
// can silently turn x^33 into y.
const degreeLimit = 32
const base = degreeLimit + 1
const bound = 10n ** 128n
type Terms = Map<number, bigint>
export type Poly = {
  readonly dimension: number
  readonly terms: ReadonlyMap<number, bigint>
}

function exponent(key: number, axis: number) {
  return Math.floor(key / base ** axis) % base
}

function degree(key: number) {
  return exponent(key, 0) + exponent(key, 1) + exponent(key, 2) + exponent(key, 3)
}

function checkVars(vars: string[], limit = 3) {
  if (
    vars.length < 1 ||
    vars.length > limit ||
    new Set(vars).size !== vars.length ||
    vars.some((v) => !/^[A-Za-z]\w{0,31}$/.test(v))
  )
    throw Error('Use distinct valid coordinate names within the chart dimension limit.')
}

function checkSize(p: Poly, size: number) {
  if (p.dimension !== size) throw Error('Polynomial dimension mismatch.')
}

function collect(terms: Terms, key: number, value: bigint) {
  const sum = (terms.get(key) ?? 0n) + value
  if (sum >= bound || sum <= -bound) throw Error('Coefficient exceeds 128 digits.')
  if (sum === 0n) terms.delete(key)
  else terms.set(key, sum)
  if (terms.size > 128) throw Error('Polynomial exceeds 128 monomials.')
}

function combine(a: Poly, b: Poly, sign: bigint): Poly {
  checkSize(a, b.dimension)
  const terms = new Map(a.terms)
  for (const [k, v] of b.terms) collect(terms, k, v * sign)
  return { dimension: a.dimension, terms }
}

export function plus(a: Poly, b: Poly) {
  return combine(a, b, 1n)
}
export function minus(a: Poly, b: Poly) {
  return combine(a, b, -1n)
}
export function isZero(p: Poly) {
  return !p.terms.size
}

export function partial(p: Poly, axis: number): Poly {
  if (!Number.isInteger(axis) || axis < 0 || axis >= p.dimension)
    throw Error('Derivative axis outside the chart.')
  const terms: Terms = new Map()
  for (const [k, v] of p.terms) {
    const power = exponent(k, axis)
    if (power) collect(terms, k - base ** axis, v * BigInt(power))
  }
  return { dimension: p.dimension, terms }
}

export function parsePoly(text: string, vars: string[]): Poly {
  checkVars(vars)
  return parseMetricPoly(text, vars)
}
export function parseMetricPoly(text: string, vars: string[]): Poly {
  checkVars(vars, 4)
  if (text.length > 32768) throw Error('Polynomial exceeds 32768 characters.')
  const tokens = text.match(/[A-Za-z]\w*|\d+|\S/g) ?? []
  if (tokens.length > 4096) throw Error('Polynomial exceeds 4096 tokens.')
  const dimension = vars.length
  let index = 0,
    depth = 0,
    budget = 65536
  function take(s: string) {
    if (tokens[index] !== s) return false
    index++
    return true
  }
  function literal(value: bigint, key = 0): Poly {
    const terms: Terms = new Map()
    collect(terms, key, value)
    return { dimension, terms }
  }
  function multiply(a: Poly, b: Poly): Poly {
    budget -= a.terms.size * b.terms.size
    if (budget < 0) throw Error('Polynomial expansion exceeds 65536 products.')
    return multiplyPoly(a, b)
  }
  function atom(): Poly {
    if (take('(')) {
      if (++depth > 32) throw Error('Parentheses nested deeper than 32.')
      const p = sum()
      if (!take(')')) throw Error('Expected closing parenthesis.')
      depth--
      return p
    }
    const token = tokens[index++]
    if (!token) throw Error('Expected a coordinate or integer.')
    if (/^\d+$/.test(token)) {
      if (token.length > 128) throw Error('Integer literal exceeds 128 digits.')
      return literal(BigInt(token))
    }
    const axis = vars.indexOf(token)
    if (axis < 0)
      throw Error(
        'Unexpected polynomial token ' +
          token +
          '. Use declared coordinates and explicit multiplication.',
      )
    return literal(1n, base ** axis)
  }
  // Power binds more tightly than unary negation. Exponents are literals.
  function factor(): Poly {
    let negative = false
    while (take('+') || take('-')) if (tokens[index - 1] === '-') negative = !negative
    let p = atom()
    if (take('^')) {
      const raw = tokens[index++]
      if (!raw || !/^\d+$/.test(raw) || Number(raw) > degreeLimit)
        throw Error('Use an integer exponent from 0 to 32.')
      const x = p
      p = literal(1n)
      for (let i = 0; i < Number(raw); i++) p = multiply(p, x)
    }
    return negative ? minus(literal(0n), p) : p
  }
  function product(): Poly {
    let p = factor()
    while (take('*')) p = multiply(p, factor())
    return p
  }
  function sum(): Poly {
    let p = product()
    while (index < tokens.length) {
      if (take('+')) p = plus(p, product())
      else if (take('-')) p = minus(p, product())
      else break
    }
    return p
  }
  const p = sum()
  if (index !== tokens.length)
    throw Error('Unexpected token ' + tokens[index] + '. Use * for multiplication.')
  return p
}

export function formatPoly(p: Poly, vars: string[]) {
  checkVars(vars, 4)
  checkSize(p, vars.length)
  const entries = [...p.terms].sort(([a], [b]) => degree(b) - degree(a) || a - b)
  return (
    entries
      .map(([key, c], i) => {
        const factors: string[] = []
        const magnitude = c < 0n ? -c : c
        if (key === 0 || magnitude !== 1n) factors.push(String(magnitude))
        vars.forEach((v, j) => {
          const e = exponent(key, j)
          if (e) factors.push(e === 1 ? v : v + '^' + e)
        })
        const prefix = c < 0n ? (i ? ' - ' : '-') : i ? ' + ' : ''
        return prefix + factors.join('*')
      })
      .join('') || '0'
  )
}

export function at(p: Poly, point: number[]) {
  checkSize(p, point.length)
  if (!point.every(Number.isFinite)) throw Error('Coordinates must be finite.')
  let result = 0
  for (const [key, c] of p.terms) {
    let term = Number(c)
    for (let j = 0; j < point.length; j++) term *= point[j] ** exponent(key, j)
    result += term
  }
  if (!Number.isFinite(result)) throw Error('Floating evaluation overflow.')
  return result
}

export function exactAt(p: Poly, point: bigint[]) {
  checkSize(p, point.length)
  if (point.some((x) => x >= bound || x <= -bound)) throw Error('Coordinate exceeds 128 digits.')
  let result = 0n
  for (const [key, c] of p.terms) {
    let term = c
    for (let j = 0; j < point.length; j++) term *= point[j] ** BigInt(exponent(key, j))
    result += term
  }
  return result
}

export function multiplyPoly(a: Poly, b: Poly): Poly {
  checkSize(a, b.dimension)
  const dimension = a.dimension
  const terms: Terms = new Map()
  for (const [i, x] of a.terms)
    for (const [j, y] of b.terms) {
      if (degree(i) + degree(j) > degreeLimit) throw Error('Polynomial degree exceeds 32.')
      collect(terms, i + j, x * y)
    }
  return { dimension, terms }
}

// Cancel common scalar and coordinate monomials for display. The chart
// restriction det g != 0 is retained independently of any cancellation.
export function fractionText(a: Poly, b: Poly, vars: string[]) {
  if (isZero(b)) throw Error('Zero denominator.')
  if (isZero(a)) return '0'
  if (a.terms.size === b.terms.size && [...a.terms].every(([k, c]) => b.terms.get(k) === c))
    return '1'
  const gcd = (x: bigint, y: bigint): bigint => (y ? gcd(y, x % y) : x < 0n ? -x : x)
  const entries = [...a.terms, ...b.terms]
  const shift = vars.reduce(
    (s, _, i) => s + base ** i * Math.min(...entries.map(([key]) => exponent(key, i))),
    0,
  )
  const leading = [...b.terms].sort(([i], [j]) => degree(j) - degree(i) || i - j)[0][1]
  const common = entries.reduce((v, [, c]) => gcd(v, c), 0n) * (leading < 0n ? -1n : 1n)
  const simplify = (p: Poly) =>
    formatPoly(
      {
        dimension: p.dimension,
        terms: new Map([...p.terms].map(([k, c]) => [k - shift, c / common])),
      },
      vars,
    )
  const num = simplify(a),
    den = simplify(b)
  if (den === '1') return num
  return (
    (a.terms.size > 1 ? '(' + num + ')' : num) +
    '/' +
    (b.terms.size > 1 || den.includes('*') ? '(' + den + ')' : den)
  )
}
