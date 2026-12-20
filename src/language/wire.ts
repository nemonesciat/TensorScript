import { fail, slotsOf, axesOf, ordered, type Node, type Space, type Wire } from './types.ts'

// Labels are assigned coordinates in output order, then in summation order.
// Each operand carries the positions needed to reconstruct its row-major offset.
export function plan(
  text: string,
  line: number,
  spaces: Space[],
  lookup: (key: string) => Pick<Node, 'kind' | 'slots'>,
) {
  const parts = text.split('->').map((s) => s.trim())
  const terms = [...parts[0].matchAll(/(\w+)\s*\[([^\]]*)\]/g)]
  if (
    parts.length !== 2 ||
    !terms.length ||
    terms.length > 16 ||
    terms
      .map((t) => t[0])
      .join('')
      .replace(/\s/g, '') !== parts[0].replace(/\s/g, '')
  )
    fail(line, 'Use indexed factors followed by -> and free indices or Int.')
  const labels = new Map<string, { sign: string; space: string; paired: boolean }>()
  const args: string[] = []
  const inputs = terms.map(([, name, raw]) => {
    args.push(name)
    const axes = axesOf(slotsOf(lookup(name)))
    const ids = raw.trim() ? raw.split(',').map((t) => t.trim()) : []
    if (ids.length !== axes.length) fail(line, name + ' needs ' + axes.length + ' indices.')
    return ids.map((id, k) => {
      const axis = axes[k],
        sign = axis.endsWith('*') ? '_' : '^',
        space = axis.replace('*', '')
      if (!/^[_^][A-Za-z]\w{0,15}$/.test(id) || id[0] !== sign)
        fail(line, 'Expected ' + sign + ' on slot ' + (k + 1) + ' of ' + name + '.')
      const key = id.slice(1),
        prior = labels.get(key)
      if (prior) {
        if (prior.paired || prior.sign === sign || prior.space !== space)
          fail(line, 'Index ' + key + ' must pair exactly two dual slots of the same space.')
        prior.paired = true
      } else labels.set(key, { sign, space, paired: false })
      return key
    })
  })
  const free = parts[1] === 'Int' ? [] : parts[1].split(',').map((s) => s.trim())
  const keys = free.map((t) => t.slice(1))
  const bound = [...labels.keys()].filter((k) => labels.get(k)!.paired)
  if (
    new Set(keys).size !== keys.length ||
    keys.length + bound.length !== labels.size ||
    free.some((s, i) => {
      const v = labels.get(keys[i])
      return !v || v.paired || s[0] !== v.sign
    })
  )
    fail(line, 'List every free index once with its original variance.')
  const slots = ordered(
    keys.map((k) => {
      const v = labels.get(k)!
      return v.space + (v.sign === '_' ? '*' : '')
    }),
  )
  const order = keys.concat(bound)
  const sizes = order.map((k) => spaces.find((s) => s.name === labels.get(k)!.space)!.dimension)
  checkWork(sizes, inputs, line)
  const wire: Wire = {
    order,
    sizes,
    free: keys.length,
    inputs: inputs.map((row) => row.map((k) => order.indexOf(k))),
  }
  return { wire, args, slots }
}

export function checkWork(sizes: number[], inputs: unknown[][], line: number) {
  if (sizes.reduce((p, n) => p * n, 1) * Math.max(1, inputs.flat().length) > 1000000)
    fail(line, 'Contraction exceeds the work limit. Split it into smaller steps.')
}
export function coordinates(sizes: number[], offset: number) {
  const at = sizes.slice()
  for (let i = at.length - 1; i >= 0; i--) {
    at[i] = offset % sizes[i]
    offset = Math.floor(offset / sizes[i])
  }
  return at
}

export function* offsets(w: Wire, index: number) {
  const count = w.sizes.slice(w.free).reduce((p, n) => p * n, 1)
  for (let k = 0; k < count; k++) {
    const at = coordinates(w.sizes, index * count + k)
    yield w.inputs.map((row) => row.reduce((s, j) => s * w.sizes[j] + at[j], 0))
  }
}
