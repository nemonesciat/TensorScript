import { live } from './live.ts'

export type Scan = {
  source: string
  target: string
  parameter: string
  clock: number
  start: number
  end: number
  count: number
  tolerance: number
}
export const rankExample: Scan = {
  source: 'p = scalar(0)\nA = matrix(p,1,0,p,2,0,0,0,1)',
  target: 'A',
  parameter: 'p.1',
  clock: 0,
  start: -2,
  end: 2,
  count: 161,
  tolerance: 1e-10,
}
export type Reading = { value: number[]; shape?: number[] }
type Evaluate = (source: string, t: number, target: string) => Reading
export type Observation = {
  norm: number
  scalar?: number
  rank?: number
  det?: number
  asymmetry?: number
  symmetric?: boolean
  skew?: boolean
  orthogonal?: boolean
}
export type Sample = { x: number; reading?: Observation; error?: string; events: string[] }
export function checkScan(raw: unknown): Scan {
  const s = raw as Scan
  if (
    typeof s?.source !== 'string' ||
    !s.source.trim() ||
    s.source.length > 16000 ||
    typeof s.target !== 'string' ||
    !/^[_a-zA-Z]\w*$/.test(s.target) ||
    typeof s.parameter !== 'string' ||
    !/^(t|[A-Za-z]\w*\.[1-9]\d*)$/.test(s.parameter)
  )
    throw Error('Choose source, target and t or a numbered input such as p.1.')
  if (!Number.isInteger(s.count) || s.count < 3 || s.count > 501) throw Error('Use 3–501 samples.')
  if (
    ![s.start, s.end, s.clock, s.tolerance].every(Number.isFinite) ||
    s.start >= s.end ||
    Math.max(Math.abs(s.start), Math.abs(s.end)) > (s.parameter === 't' ? 2 : 1e6) ||
    Math.abs(s.clock) > 2 ||
    s.tolerance < 1e-14 ||
    s.tolerance > 0.01
  )
    throw Error(
      'Use an increasing range within ±2 for t or ±10⁶ for inputs, and tolerance 1e−14 to 0.01.',
    )
  return s
}

// A parameter replaces one literal argument, never a wire or nested expression.
export function parameterSource(s: Scan, x: number) {
  if (s.parameter === 't') return s.source
  const [name, port] = s.parameter.split('.'),
    lines = s.source.split('\n')
  let local = false
  for (const [i, line] of lines.entries()) {
    if (/^\s*def\s/.test(line)) local = true
    if (/^\s*end\s*(#.*)?$/.test(line)) local = false
    if (local) continue
    const m = /^(\s*([A-Za-z]\w*)\s*=\s*\w+\s*\()([^#]*)(\)\s*(?:#.*)?)$/.exec(line)
    if (!m || m[2] !== name) continue
    let level = 0,
      begin = 0,
      index = 1
    for (let j = 0; j <= m[3].length; j++) {
      const c = m[3][j]
      if (c === '(') level++
      if (c === ')') level--
      if (!level && (c === ',' || j === m[3].length)) {
        if (index === +port) {
          if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(m[3].slice(begin, j).trim()))
            break
          lines[i] = m[1] + m[3].slice(0, begin) + String(x) + m[3].slice(j) + m[4]
          return lines.join('\n')
        }
        index++
        begin = j + 1
      }
    }
    break
  }
  throw Error('Expected a literal numeric input at ' + s.parameter)
}

// Complete pivoting with a single scale-aware threshold, matching Workbench rank.
export function observe({ value: a, shape }: Reading, tol: number): Observation {
  if (!a.length || !a.every(Number.isFinite)) throw Error('Undefined or nonfinite result.')
  const norm = a.reduce((h, x) => Math.hypot(h, x), 0)
  if (!Number.isFinite(norm)) throw Error('Norm overflow.')
  if (!shape) return a.length === 1 ? { norm, scalar: a[0] } : { norm }
  const [rows, cols] = shape
  if (
    shape.length !== 2 ||
    ![rows, cols].every((n) => Number.isInteger(n) && n > 0 && n <= 32) ||
    rows * cols !== a.length
  )
    throw Error('Use matrices up to 32 × 32.')
  const scale = Math.max(1, ...a.map(Math.abs))
  const m = Array.from({ length: rows }, (_, i) =>
    a.slice(i * cols, i * cols + cols).map((v) => v / scale),
  )
  let rank = 0,
    det = 1
  for (let k = 0; k < Math.min(rows, cols); k++) {
    let u = k,
      v = k
    for (let i = k; i < rows; i++)
      for (let j = k; j < cols; j++)
        if (Math.abs(m[i][j]) > Math.abs(m[u][v])) {
          u = i
          v = j
        }
    if (m[u][v] === 0) {
      det = 0
      break
    }
    if (u !== k) {
      ;[m[k], m[u]] = [m[u], m[k]]
      det *= -1
    }
    if (v !== k) {
      for (const row of m) [row[k], row[v]] = [row[v], row[k]]
      det *= -1
    }
    if (k === rank && Math.abs(m[k][k]) > tol) rank++
    det *= m[k][k] * scale
    for (let i = k + 1; i < rows; i++) {
      const ratio = m[i][k] / m[k][k]
      for (let j = k + 1; j < cols; j++) m[i][j] -= ratio * m[k][j]
    }
  }
  if (rows !== cols) return { rank, norm }
  let asymmetry = 0,
    sum = 0,
    gram = 0
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      const x = a[i * cols + j] / scale,
        y = a[j * cols + i] / scale
      asymmetry = Math.max(asymmetry, Math.abs(x - y))
      sum = Math.max(sum, Math.abs(x + y))
      if (scale <= 2) {
        let dot = 0
        for (let k = 0; k < rows; k++) dot += a[k * cols + i] * a[k * cols + j]
        gram = Math.max(gram, Math.abs(dot - Number(i === j)))
      }
    }
  return {
    rank,
    norm,
    det: Number.isFinite(det) ? det : undefined,
    asymmetry,
    symmetric: asymmetry <= tol,
    skew: sum <= tol,
    orthogonal: scale <= 2 && gram <= tol,
  }
}
function standalone(source: string, t: number, target: string): Reading {
  const n = live(source, t).nodes.find((n) => n.name === target)
  if (!n) throw Error('Unknown target ' + target)
  return { value: n.data, shape: n.kind === 'map' ? [3, 3] : undefined }
}
function coordinate(s: Scan, i: number) {
  return i === s.count - 1 ? s.end : s.start + ((s.end - s.start) * i) / (s.count - 1)
}
// Keep the original interval endpoints at the adjacent samples.
export function refineScan(input: Scan, index: number, between = false): Scan {
  const s = checkScan(input)
  if (!Number.isInteger(index) || index < 0 || index >= s.count)
    throw Error('Select a sample first.')
  const start = coordinate(s, Math.max(0, index - 1))
  const end = coordinate(s, Math.min(s.count - 1, between && index > 0 ? index : index + 1))
  if (
    end - start >= s.end - s.start ||
    start + (end - start) / 100 === start ||
    end - (end - start) / 100 === end
  )
    throw Error('No finer interval at this precision.')
  return { ...s, start, end, count: 101 }
}
export function* discover(input: Scan, evaluate: Evaluate = standalone): Generator<Sample> {
  const s = checkScan(input)
  parameterSource(s, s.start)
  let prev: Observation | undefined
  for (let i = 0; i < s.count; i++) {
    const x = coordinate(s, i)
    const events: string[] = []
    try {
      const reading = observe(
        evaluate(parameterSource(s, x), s.parameter === 't' ? x : s.clock, s.target),
        s.tolerance,
      )
      if (prev) {
        if (prev.rank !== reading.rank) events.push('Rank ' + prev.rank + ' → ' + reading.rank)
        for (const [key, label] of [
          ['symmetric', 'Symmetry'],
          ['skew', 'Skew symmetry'],
          ['orthogonal', 'Orthogonality'],
        ] as const)
          if (prev[key] !== reading[key]) events.push(label + (reading[key] ? ' gained' : ' lost'))
        for (const key of ['det', 'scalar'] as const) {
          const a = prev[key],
            b = reading[key]
          if (a !== undefined && b !== undefined && Math.sign(a) !== Math.sign(b))
            events.push(
              (key === 'det' ? 'Determinant' : 'Value') +
                (b === 0 ? ' zero' : a === 0 ? ' leaves zero' : ' sign change'),
            )
        }
      }
      prev = reading
      yield { x, reading, events }
    } catch (e) {
      prev = undefined
      yield { x, error: (e as Error).message, events: [] }
    }
  }
}
export function scanCsv(rows: Sample[]) {
  return (
    [
      'parameter,norm,scalar,rank,det,asymmetry,symmetric,skew,orthogonal,events,status',
      ...rows.map(({ x, reading: r, events, error }) =>
        [
          x,
          r?.norm,
          r?.scalar,
          r?.rank,
          r?.det,
          r?.asymmetry,
          r?.symmetric,
          r?.skew,
          r?.orthogonal,
          events.join(' / '),
          error ? 'invalid' : 'ok',
        ].join(','),
      ),
    ].join('\n') + '\n'
  )
}
