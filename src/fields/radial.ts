// Exact univariate chain and quotient rules over rational functions.
// Function calls act as named atoms with a registered derivative.
type Poly = Map<string, bigint>
type Q = { n: Poly; d: Poly }
const one: Poly = new Map([['', 1n]])
function atom(key: string, c = 1n): Q {
  return { n: c ? new Map([[key, c]]) : new Map(), d: one }
}
const unit = atom(''),
  zero = atom('', 0n)
function factors(s: string) {
  return s ? s.split('|') : []
}
function collect(p: Poly, key: string, c: bigint) {
  const v = (p.get(key) ?? 0n) + c
  if (!v) p.delete(key)
  else p.set(key, v)
  if (p.size > 96 || key.length > 1024 || v.toString().length > 128)
    throw Error('Symbolic expression too large.')
}
function print(p: Poly) {
  return (
    [...p.keys()]
      .sort()
      .map((k, i) => {
        const c = p.get(k)!,
          a = c < 0n ? -c : c
        const parts: string[] = []
        const list = factors(k)
        for (const x of new Set(list)) {
          const count = list.filter((y) => x === y).length
          parts.push(count > 1 ? x + '^' + count : x)
        }
        if (a !== 1n || !k) parts.unshift(String(a))
        return (c < 0n ? (i ? ' - ' : '-') : i ? ' + ' : '') + parts.join('*')
      })
      .join('') || '0'
  )
}
function show(x: Q) {
  const n = print(x.n),
    d = print(x.d)
  if (d === '1') return n
  return (
    (x.n.size > 1 ? '(' + n + ')' : n) + '/' + (x.d.size > 1 || d.includes('*') ? '(' + d + ')' : d)
  )
}

export function radialAlgebra(formula: string, formal = true) {
  let budget = 180000
  function spend(n: number) {
    if ((budget -= n) < 0) throw Error('Symbolic work limit exceeded.')
  }
  function product(a: Poly, b: Poly) {
    spend(a.size * b.size + 1)
    const out: Poly = new Map()
    for (const [x, c] of a)
      for (const [y, d] of b) collect(out, [...factors(x), ...factors(y)].sort().join('|'), c * d)
    return out
  }
  function reduce(n: Poly, d: Poly): Q {
    if (!d.size) throw Error('Zero symbolic denominator.')
    if (!n.size) return zero
    const entries = [...n, ...d]
    const gcd = (x: bigint, y: bigint): bigint => (y ? gcd(y, x % y) : x < 0n ? -x : x)
    const scale =
      entries.reduce((v, [, c]) => gcd(v, c), 0n) *
      (d.get([...d.keys()].sort()[0])! < 0n ? -1n : 1n)
    const common = factors(entries[0][0])
    for (const [key] of entries) {
      const list = factors(key)
      for (let i = common.length - 1; i >= 0; i--) {
        const j = list.indexOf(common[i])
        if (j === -1) common.splice(i, 1)
        else list.splice(j, 1)
      }
    }
    function cancel(p: Poly): Poly {
      const out: Poly = new Map()
      for (const [key, c] of p) {
        const xs = factors(key)
        for (const x of common) xs.splice(xs.indexOf(x), 1)
        out.set(xs.join('|'), c / scale)
      }
      return out
    }
    return { n: cancel(n), d: cancel(d) }
  }
  const mul = (a: Q, b: Q) => reduce(product(a.n, b.n), product(a.d, b.d))
  const div = (a: Q, b: Q) => reduce(product(a.n, b.d), product(a.d, b.n))
  function add(a: Q, b: Q, s = 1n) {
    const n = product(a.n, b.d)
    for (const [k, c] of product(b.n, a.d)) collect(n, k, s * c)
    return reduce(n, product(a.d, b.d))
  }
  const sub = (a: Q, b: Q) => add(a, b, -1n)
  const r = atom('r'),
    two = atom('', 2n)
  const calls = new Map<string, { name: string; arg: Q }>()
  function call(name: string, arg: Q) {
    const key = name + '(' + show(arg) + ')'
    if (key.length > 320) throw Error('Nested function too large.')
    calls.set(key, { name, arg })
    return atom(key)
  }
  const cache = new Map<string, Q>([
    ['r', unit],
    ['M', zero],
  ])
  function chain(key: string): Q {
    const known = cache.get(key)
    if (known) return known
    const { name, arg } = calls.get(key)!
    const outer =
      name === 'sin'
        ? call('cos', arg)
        : name === 'cos'
          ? sub(zero, call('sin', arg))
          : name === 'exp'
            ? call('exp', arg)
            : call(name + "'", arg)
    const result = mul(outer, diff(arg))
    cache.set(key, result)
    return result
  }
  function derivative(p: Poly) {
    let total = zero
    for (const [key, c] of p) {
      const xs = factors(key)
      for (let i = 0; i < xs.length; i++) {
        const others = xs.slice()
        others.splice(i, 1)
        total = add(total, mul(atom(others.join('|'), c), chain(xs[i])))
      }
    }
    return total
  }
  function diff(x: Q): Q {
    const d = { n: x.d, d: one }
    return div(sub(mul(derivative(x.n), d), mul({ n: x.n, d: one }, derivative(x.d))), mul(d, d))
  }
  if (formula.length > 512) throw Error('Limit F to 512 characters.')
  const tokens = formula.match(/[A-Za-z]\w*|\d+|\S/g) ?? []
  if (tokens.length > 128) throw Error('Limit F to 128 tokens.')
  let pos = 0
  function take(s: string) {
    if (tokens[pos] !== s) return false
    pos++
    return true
  }
  function group(): Q {
    if (!take('(')) throw Error('Expected opening parenthesis.')
    const x = sum()
    if (!take(')')) throw Error('Unclosed parenthesis.')
    return x
  }
  function factor(): Q {
    if (take('-')) return sub(zero, factor())
    let a: Q
    if (tokens[pos] === '(') a = group()
    else {
      const t = tokens[pos++]
      if (t === 'r' || t === 'M') a = atom(t)
      else if (/^\d{1,12}$/.test(t ?? '')) a = atom('', BigInt(t))
      else if (['sin', 'cos', 'exp'].includes(t) || (formal && /^[A-Za-z]\w*$/.test(t ?? '')))
        a = call(t, group())
      else throw Error('Use r, M, integers, sin, cos or exp in F.')
    }
    if (take('^')) {
      const invert = take('-'),
        t = tokens[pos++]
      if (!/^\d+$/.test(t ?? '') || Number(t) > 12)
        throw Error('Use integer powers from −12 to 12.')
      let power = unit
      for (let i = 0; i < Number(t); i++) power = mul(power, a)
      a = invert ? div(unit, power) : power
    }
    return a
  }
  function term() {
    let x = factor()
    while (tokens[pos] === '*' || tokens[pos] === '/')
      x = tokens[pos++] === '*' ? mul(x, factor()) : div(x, factor())
    return x
  }
  function sum() {
    let x = term()
    while (tokens[pos] === '+' || tokens[pos] === '-') {
      const sign = tokens[pos++] === '+' ? 1n : -1n
      x = add(x, term(), sign)
    }
    return x
  }

  const f = sum()
  if (pos !== tokens.length) throw Error('Unexpected token in F. Use explicit multiplication.')
  if (!f.n.size) throw Error('F cannot vanish identically.')
  const first = diff(f),
    second = diff(first)
  const radial = div(add(mul(r, first), sub(f, unit)), mul(r, r))
  const angular = add(div(first, r), div(second, two))
  const divergence = add(diff(radial), div(mul(two, sub(radial, angular)), r))
  return {
    F: show(f),
    first: show(first),
    second: show(second),
    radial: show(radial),
    angular: show(angular),
    scalar: show(sub(zero, mul(two, add(radial, angular)))),
    divergence: show(divergence),
    vacuum: !radial.n.size && !angular.n.size,
  }
}
