// Values, first partials and row-major second partials at one chart point.
export type Jet = { v: number; d: number[]; h: number[] }
export function jet(formula: string, vars: string[], point: number[]): Jet {
  const n = vars.length
  const tokens = formula.match(/(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?|[A-Za-z]\w*|[^\s]/g) ?? []
  if (tokens.length > 512) throw Error('Use at most 512 tokens per metric component.')
  let pos = 0
  function take(x: string) {
    if (tokens[pos] !== x) return false
    pos++
    return true
  }
  const constant = (v: number): Jet => ({ v, d: Array(n).fill(0), h: Array(n * n).fill(0) })
  function unary(a: Jet, v: number, d: number, h: number) {
    return {
      v,
      d: a.d.map((x) => x * d),
      h: a.h.map((x, i) => x * d + h * a.d[Math.floor(i / n)] * a.d[i % n]),
    }
  }
  function power(a: Jet, k: number) {
    if (!Number.isInteger(k) || Math.abs(k) > 16)
      throw Error('Use an integer exponent between −16 and 16.')
    if (k === 0) return constant(1)
    if (k === 1) return a
    return unary(a, a.v ** k, k * a.v ** (k - 1), k * (k - 1) * a.v ** (k - 2))
  }
  function multiply(a: Jet, b: Jet): Jet {
    return {
      v: a.v * b.v,
      d: a.d.map((x, i) => x * b.v + b.d[i] * a.v),
      h: a.h.map((x, i) => {
        const j = Math.floor(i / n),
          k = i % n
        return x * b.v + b.h[i] * a.v + a.d[j] * b.d[k] + a.d[k] * b.d[j]
      }),
    }
  }
  function group() {
    if (!take('(')) throw Error('Expected an opening parenthesis.')
    const x = sum()
    if (!take(')')) throw Error('Unclosed expression.')
    return x
  }
  function atom(): Jet {
    if (take('-')) {
      const x = atom()
      return unary(x, -x.v, -1, 0)
    }
    let a: Jet
    if (tokens[pos] === '(') a = group()
    else {
      const token = tokens[pos++],
        i = vars.indexOf(token)
      if (i >= 0) {
        a = constant(point[i])
        a.d[i] = 1
      } else if (token === 'pi') a = constant(Math.PI)
      else if (['sin', 'cos', 'exp'].includes(token)) {
        const x = group(),
          s = Math.sin(x.v),
          c = Math.cos(x.v),
          e = Math.exp(x.v)
        a =
          token === 'sin'
            ? unary(x, s, c, -s)
            : token === 'cos'
              ? unary(x, c, -s, -c)
              : unary(x, e, e, e)
      } else if (Number.isFinite(Number(token))) a = constant(Number(token))
      else throw Error('Unknown expression token ' + (token ?? 'at end'))
    }
    if (take('^')) a = power(a, (take('-') ? -1 : 1) * Number(tokens[pos++]))
    return a
  }
  function term() {
    let a = atom()
    while (tokens[pos] === '*' || tokens[pos] === '/') {
      const div = tokens[pos++] === '/',
        b = atom()
      a = multiply(a, div ? power(b, -1) : b)
    }
    return a
  }
  function sum(): Jet {
    let a = term()
    while (tokens[pos] === '+' || tokens[pos] === '-') {
      const sign = tokens[pos++] === '+' ? 1 : -1,
        b = term()
      a = {
        v: a.v + sign * b.v,
        d: a.d.map((x, i) => x + sign * b.d[i]),
        h: a.h.map((x, i) => x + sign * b.h[i]),
      }
    }
    return a
  }
  const r = sum()
  if (pos !== tokens.length) throw Error('Unexpected token ' + tokens[pos])
  if (![r.v, ...r.d, ...r.h].every(Number.isFinite))
    throw Error('Metric or derivatives undefined at this point.')
  return r
}
