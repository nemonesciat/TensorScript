import { assumeInvertible } from './linear.ts'
import { Products } from './products.ts'
import { plan } from './wire.ts'
import { resolveImport } from './imports.ts'
import {
  fail,
  axesOf,
  kindOf,
  same,
  shape,
  slotsOf,
  type Check,
  type Node,
  type Program,
  type Space,
} from './types.ts'
import { lowerExpression } from './expressions.ts'
import { annotation, checkName } from './syntax.ts'
import { header, type Template } from './functions.ts'

export function compile(source: string): Program {
  if (typeof source !== 'string' || source.length > 65536)
    fail(0, 'Use at most 65536 characters of source.')

  const rows = source.split(/\r\n?|\n/)
  if (rows.length > 2048) fail(0, 'Use at most 2048 lines.')
  let domain: 'Int' | 'Rat' | undefined
  const first = rows.findIndex((row) => row.split('#', 1)[0].trim())
  const concrete: Space[] = []
  const global = new Map<string, Node>(),
    functions = new Map<string, Template>(),
    checks: Check[] = []
  const products = new Products()
  let nested = false
  let current: Template | undefined
  function parseLine(raw: string, i: number, origin?: { id: string; step: number }) {
    const line = i + 1
    let text = raw.split('#', 1)[0].trim()
    if (!text) return
    if (!origin && /^domain\s+(Int|Rat)$/.test(text)) {
      if (i !== first) fail(line, 'Declare the scalar domain once before all calculations.')
      domain = text.endsWith('Rat') ? 'Rat' : 'Int'
      return
    }
    const extended = domain === 'Rat' && /^symbol\s+.+\s+from\s+Int$/.test(text)
    if (extended) text = text.replace(/\s+from\s+Int$/, '')
    if (domain === 'Rat' && !origin) {
      if (/\bInt\b/.test(text)) fail(line, 'Use Rat for scalars in domain Rat.')
      // The existing slot grammar uses Int for the empty tuple.
      text = text.replace(/\bRat\b/g, 'Int')
    }
    const spaces = current?.params.length
      ? concrete.concat(current.params.map((name) => ({ name, line, dimension: 1 })))
      : concrete
    const names = current?.body ?? global
    const lookup = (key: string) =>
      (/^[A-Za-z]\w*$/.test(key) ? names.get(key) : undefined) ??
      products.field(names, key) ??
      current?.inputs.get(key) ??
      fail(line, 'Define ' + key + ' on an earlier line.')
    function fresh(key: string) {
      checkName(key, line)
      if (domain === 'Rat' && key === 'Int') fail(line, 'Rat is reserved for scalars.')
      if (
        names.has(key) ||
        products.has(names, key) ||
        current?.inputs.has(key) ||
        (!(origin && current) && (functions.has(key) || spaces.some((s) => s.name === key)))
      )
        fail(line, key + ' is already defined.')
    }

    if (!origin && /^structure\s+\w+(?:<[^<>]*>)?\s*\(/.test(text)) {
      if (current || global.size) fail(line, 'Declare structures before calculations.')
      products.declare(text, line, spaces, fresh)
      return
    }
    if (!origin && /^import\s+/.test(text) && !/^import\s*[:=]/.test(text)) {
      if (current || global.size) fail(line, 'Import after spaces and before calculations.')
      const { id, source: body } = resolveImport(text, spaces, line)
      body.split('\n').forEach((row, k) => parseLine(row, i, { id, step: k + 1 }))
      return
    }
    if (/^def\s+/.test(text) && !/^def\s*[:=]/.test(text)) {
      if (current || global.size || functions.size >= 16)
        fail(line, 'Put up to 16 functions between spaces and calculations.')
      const fn = header(text, line, spaces)
      if (domain === 'Rat' && fn.name === 'fromInt')
        fail(line, 'fromInt is reserved for integer extension in domain Rat.')
      fresh(fn.name)
      current = fn
      return
    }
    if (text === 'end') {
      if (!current?.result) fail(line, 'Expected a function with a final return.')
      functions.set(current.name, current)
      current = undefined
      return
    }
    if (current?.result) fail(line, 'Close the function with end after return.')
    const declaration = /^space\s+(\w+)\s*=\s*(\d+)$/.exec(text)
    if (declaration) {
      if (current || functions.size || products.schemas.size)
        fail(line, 'Declare spaces before functions.')
      const [, key, size] = declaration
      fresh(key)
      if (key === 'Int' || names.size || spaces.length >= 12)
        fail(line, 'Declare up to 12 spaces before calculations. Int is reserved for scalars.')
      if (!/^[1-8]$/.test(size)) fail(line, 'Use a dimension from 1 to 8.')
      spaces.push({ name: key, dimension: Number(size), line })
      return
    }

    const symbols = /^symbol\s+([^:]+)\s*:\s*(.+)$/.exec(text)
    if (symbols) {
      if (current || (!spaces.length && !domain))
        fail(line, 'Declare map symbols at top level after spaces.')
      const tag = symbols[2].trim().replace(/^End\((\w+)\)$/, '$1 -> $1')
      const slots = annotation(tag, line, spaces)
      const [m, n] = shape(spaces, slots)
      if (m * n > 16384) fail(line, 'Symbol exceeds 16384 components.')
      for (const key of symbols[1].split(',').map((x) => x.trim())) {
        fresh(key)
        if (names.size >= 40) fail(line, 'Use at most 40 definitions.')
        names.set(key, {
          name: key,
          slots,
          kind: kindOf(slots),
          op: 'symbol',
          args: [],
          line,
          ...(extended ? { extension: 'Int' as const } : {}),
        })
      }
      return
    }
    const invertible = /^assume\s+invertible\(\s*(\w+)\s*\)$/.exec(text)
    if (invertible) {
      if (current || checks.length || domain !== 'Rat')
        fail(line, 'Declare invertibility in domain Rat before claims.')
      assumeInvertible(invertible[1], global, spaces, line)
      return
    }
    const nonzero = /^assume\s+nonzero\(\s*(\w+)\s*\)$/.exec(text)
    if (nonzero) {
      const target = global.get(nonzero[1])
      if (domain !== 'Rat' || current || checks.length || target?.kind !== 'scalar')
        fail(line, 'Assume nonzero on an earlier Rat scalar before any claims.')
      if (target.nonzeroLine) fail(line, 'Duplicate nonzero assumption.')
      if ([...global.values()].some((n) => n.op === 'div' && n.args[1] === target.name))
        fail(line, 'Declare nonzero before dividing by ' + target.name + '.')
      target.nonzeroLine = line
      return
    }
    const swap = /^assume\s+(symmetric|antisymmetric)\(\s*(\w+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/.exec(
      text,
    )
    if (swap) {
      const node = global.get(swap[2])
      if (
        current ||
        node?.op !== 'symbol' ||
        checks.length ||
        [...global.values()].some((n) => n.op !== 'symbol')
      )
        fail(line, 'Declare swaps on symbols before calculations.')
      const axes = axesOf(slotsOf(node)),
        i = Number(swap[3]) - 1,
        j = Number(swap[4]) - 1
      if (i === j || !axes[i] || axes[i] !== axes[j])
        fail(line, 'Choose distinct slots with the same space and variance.')
      const swaps = (node.swaps ??= [])
      if (swaps.length >= 12) fail(line, 'Use at most twelve swaps per symbol.')
      swaps.push({ i, j, sign: swap[1] === 'symmetric' ? 1 : -1, line })
      return
    }
    const request = /^(expand|simplify)\s+(\w+)$/.exec(text)
    const proof = /^prove\s+(\w+)\s*=\s*(\w+)$/.exec(text)
    if (request || proof) {
      if (current || ![...global.values()].some((n) => n.op === 'symbol'))
        fail(line, 'Declare symbolic maps first.')
      if (checks.length >= 20) fail(line, 'Use at most 20 requests.')
      const left = request?.[2] ?? proof![1]
      const right = proof?.[2] ?? left
      const lhs = lookup(left)

      if (right !== 'zero' || names.has(right))
        same(slotsOf(lhs), slotsOf(lookup(right)), line, 'Symbolic equality')
      checks.push({
        action: proof ? 'prove' : request![1] === 'expand' ? 'expand' : 'simplify',
        left,
        right,
        line,
      })
      return
    }

    const quantified = /^assert\s+(forall|exists)\s+([^:]+):\s*([^=]+)=\s*(.+)$/.exec(text)
    if (quantified) {
      if (current || !spaces.length || checks.length >= 20 || names.size > 38)
        fail(line, 'A finite check needs named spaces and room for two nodes and an assertion.')
      const [, quantifier, indices, lhs, rhs] = quantified
      if (!indices.trim().match(/^[_^]/)) fail(line, 'Specify at least one signed free index.')
      function side(expr: string, key: string) {
        const { slots, args, wire } = plan(expr + ' -> ' + indices, line, spaces, lookup)
        const [m, n] = shape(spaces, slots)
        if (m * n > 16384) fail(line, 'Finite check exceeds 16384 components.')
        const name = key + '.' + (checks.length + 1)
        names.set(name, { name, slots, args, wire, op: 'wire', kind: kindOf(slots), line })
        return name
      }
      const left = side(lhs, 'left'),
        right = side(rhs, 'right')
      same(names.get(left)!.slots!, names.get(right)!.slots!, line, 'Quantified equality')
      checks.push({ line, left, right, quantifier: quantifier === 'forall' ? 'forall' : 'exists' })
      return
    }
    const assertion = /^assert\s+(\w+)\s*=\s*(\w+)$/.exec(text)
    if (assertion) {
      if (current) fail(line, 'Place assertions outside functions.')
      const [, left, right] = assertion
      if (checks.length >= 20) fail(line, 'Use at most 20 assertions.')
      same(slotsOf(lookup(left)), slotsOf(lookup(right)), line, 'Equality')
      checks.push({ left, right, line })
      return
    }

    const returning = current && /^return\s+/.test(text) && !/^return\s*[:=]/.test(text)
    if (returning && current) {
      const key = text.slice(6).trim()
      if (/^\w+$/.test(key)) {
        const parent = lookup(key)
        const slots = slotsOf(parent)
        same(current.output, slots, line, current.name + ' return')
        if ([...names.keys()].at(-1) === key) current.result = key
        else {
          if (names.size >= 40) fail(line, 'Use at most 40 definitions.')
          current.result = '$return'
          names.set(current.result, {
            name: current.result,
            line,
            kind: parent.kind,
            slots,
            op: 'copy',
            args: [key],
          })
        }
        return
      }
      current.result = '$return'
    }
    const definition = returning
      ? ['', '$return', '', text.slice(6).trim()]
      : /^(\w+)(?:\s*:\s*([^=]+))?\s*=\s*(.+)$/.exec(text)
    if (!definition) fail(line, 'Use a definition or assert left = right.')
    const [, name, tag, expr] = definition
    if (!returning) fresh(name)
    if (names.size >= 40) fail(line, 'Use at most 40 definitions.')
    if (!domain && !spaces.length && (tag || expr.includes('[')))
      fail(line, 'Declare a named space first, for example space V = 3.')
    const expected = returning
      ? current!.output
      : tag
        ? annotation(tag.trim(), line, spaces)
        : undefined

    const lift = /^fromInt\((.*)\)$/.exec(expr)
    if (lift && domain === 'Rat') {
      if (current || !expected) fail(line, 'Use a typed top-level declaration for fromInt.')
      const args = lift[1].split(',').map((s) => s.trim())
      const [r, c] = shape(spaces, expected)
      if (
        args.length !== r * c ||
        args.length > 16384 ||
        args.some((s) => !/^[-+]?\d{1,12}$/.test(s))
      )
        fail(line, 'fromInt expects ' + r * c + ' integer entries of up to 12 digits.')
      names.set(name, {
        name,
        line,
        slots: expected,
        kind: kindOf(expected),
        op: 'tensor',
        extension: 'Int',
        args: args.map((s) => String(BigInt(s))),
      })
      return
    }
    if (!origin && products.bind(names, name, expr, line, lookup, expected)) return
    if (expr.includes('->')) {
      const { slots, args, wire } = plan(expr, line, spaces, lookup)
      if (expected) same(expected, slots, line, 'Output')
      const [rows, cols] = shape(spaces, slots)
      if (rows * cols > 16384) fail(line, 'Tensor exceeds 16384 components.')
      names.set(name, {
        name,
        kind: kindOf(slots),
        line,
        slots,
        op: 'wire',
        wire,
        args,
        ...(origin ? { origin } : {}),
      })
      return
    }
    const expanded = lowerExpression(expr, name, expected, {
      topLevel: !current && !origin,
      domain,
      names,
      functions,
      params: current?.params ?? [],
      spaces,
      line,
      origin,
      lookup,
    })
    nested ||= expanded
  }
  rows.forEach((raw, i) => parseLine(raw, i))
  if (current) fail(rows.length, 'Missing end for ' + current.name + '.')
  const spaces = concrete
  if (!spaces.length && source.length > 32768)
    fail(0, 'Use at most 32768 characters of legacy source.')
  if (!global.size) fail(0, 'Define at least one value.')
  const nodes = [...global.values()]

  if (global.has('zero') && nodes.some((n) => n.op === 'symbol'))
    fail(global.get('zero')!.line, 'The name zero is reserved in formal programs.')
  if (domain) return { format: 'tensorscript/4', domain, source, spaces, nodes, checks }
  if (
    products.schemas.size ||
    nested ||
    functions.size ||
    nodes.some((n) => n.op === 'symbol' || n.generator || n.wire || n.op === 'tensor')
  )
    return { format: 'tensorscript/3', source, spaces, nodes, checks }
  return spaces.length
    ? { format: 'tensorscript/2', spaces, nodes, checks }
    : { format: 'tensorscript/1', nodes, checks }
}
