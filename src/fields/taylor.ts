// Bivariate truncated power series. Entry (i,j) is the mixed derivative
// divided by i! j!, so multiplication is ordinary coefficient convolution.
type Series = number[]
type Expr = (p: number[], algebra: ReturnType<typeof series>) => Series
export function series(order: number, axes: number[]) {
  if (!Number.isInteger(order) || order < 0 || order > 6)
    throw Error('Taylor order must be 0 to 6.')
  const n = order + 1
  function constant(c: number) {
    const a = Array(n * n).fill(0) as Series
    a[0] = c
    return a
  }
  function variable(p: number[], i: number) {
    const a = constant(p[i])
    if (order && axes.includes(i)) a[i === axes[0] ? n : 1] = 1
    return a
  }
  function add(a: Series, b: Series, sign = 1) {
    return a.map((v, i) => v + sign * b[i])
  }
  function mul(a: Series, b: Series) {
    const z = constant(0)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n - i; j++) {
        const v = a[i * n + j]
        if (v === 0) continue
        for (let k = 0; k < n - i - j; k++)
          for (let l = 0; l < n - i - j - k; l++) z[(i + k) * n + j + l] += v * b[k * n + l]
      }
    return z
  }
  function compose(a: Series, name: string) {
    const c = a[0],
      delta = a.slice()
    delta[0] = 0
    if (name === 'inverse' && c === 0) throw Error('Division by zero at a probe or grid sample.')
    const values =
      name === 'sin'
        ? [Math.sin(c), Math.cos(c), -Math.sin(c), -Math.cos(c)]
        : name === 'cos'
          ? [Math.cos(c), -Math.sin(c), -Math.cos(c), Math.sin(c)]
          : [Math.exp(c)]
    let out = constant(0),
      term = constant(1),
      factor = 1
    for (let k = 0; k <= order; k++) {
      const weight =
        name === 'inverse' ? (-1) ** k * (1 / c) ** (k + 1) : values[k % values.length] / factor
      out = add(out, term, weight)
      if (k < order) term = mul(term, delta)
      factor *= k + 1
    }
    return out
  }
  function power(a: Series, k: number) {
    let result = constant(1)
    if (!a.every(Number.isFinite)) throw Error('Non-finite operand.')
    if (k < 0) a = compose(a, 'inverse')
    for (let i = 0; i < Math.abs(k); i++) result = mul(result, a)
    return result
  }
  return { constant, variable, add, mul, compose, power }
}

export function compileComponent(text: string, vars: string[]): Expr {
  const tokens = text.match(/(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?|[A-Za-z]\w*|\S/g) ?? []
  if (!tokens.length || tokens.length > 512) throw Error('Use 1–512 tokens per component.')
  let pos = 0
  function take(t: string) {
    if (tokens[pos] !== t) return false
    pos++
    return true
  }
  function group(): Expr {
    if (!take('(')) throw Error('Expected (.')
    const f = sum()
    if (!take(')')) throw Error('Expected ).')
    return f
  }
  function atom(): Expr {
    if (take('-')) {
      const f = atom()
      return (p, a) => f(p, a).map((x) => -x)
    }
    let f: Expr
    if (tokens[pos] === '(') f = group()
    else {
      const name = tokens[pos++],
        i = vars.indexOf(name)
      if (i >= 0) f = (p, a) => a.variable(p, i)
      else if (['sin', 'cos', 'exp'].includes(name)) {
        const g = group()
        f = (p, a) => a.compose(g(p, a), name)
      } else if (name === 'pi' || Number.isFinite(Number(name)))
        f = (_, a) => a.constant(name === 'pi' ? Math.PI : Number(name))
      else throw Error('Unknown component token ' + (name ?? 'at end'))
    }
    if (!take('^')) return f
    const k = (take('-') ? -1 : 1) * Number(tokens[pos++])
    if (!Number.isInteger(k) || Math.abs(k) > 32) throw Error('Use integer powers from −32 to 32.')
    return (p, a) => a.power(f(p, a), k)
  }
  function product(): Expr {
    let f = atom()
    while (tokens[pos] === '*' || tokens[pos] === '/') {
      const g = f,
        divide = tokens[pos++] === '/',
        h = atom()
      f = (p, a) => a.mul(g(p, a), divide ? a.compose(h(p, a), 'inverse') : h(p, a))
    }
    return f
  }
  function sum(): Expr {
    let f = product()
    while (tokens[pos] === '+' || tokens[pos] === '-') {
      const g = f,
        sign = tokens[pos++] === '+' ? 1 : -1,
        h = product()
      f = (p, a) => a.add(g(p, a), h(p, a), sign)
    }
    return f
  }
  const f = sum()
  if (pos !== tokens.length) throw Error('Unexpected token ' + tokens[pos])
  return (p, a) => {
    const result = f(p, a)
    if (!result.every(Number.isFinite)) throw Error('Non-finite Taylor coefficient or sample.')
    return result
  }
}
