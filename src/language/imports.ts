import { library, type Entry } from './catalog.ts'
import { fail, type Space } from './types.ts'

export function parameters(entry: Entry) {
  return entry.signature.includes('@W') ? ['V', 'W'] : ['V']
}

export function definition(entry: Entry, slots = parameters(entry), name = entry.id.split('.')[1]) {
  const signature = entry.signature.replaceAll('@V', slots[0]).replaceAll('@W', slots[1] ?? 'W')
  const body = entry.body.replaceAll('@V', slots[0]).replaceAll('@W', slots[1] ?? 'W')
  return ['def ' + name + signature, ...body.split('\n').map((s) => '  ' + s), 'end'].join('\n')
}

export function exampleFor(entry: Entry) {
  const triangle = entry.id === 'forms.coboundary'
  const spaces = triangle
    ? 'space V = 3\nspace W = 3\nspace F = 1'
    : 'space V = ' +
      (entry.dimension ?? 2) +
      (parameters(entry).length === 2 ? '\nspace W = 3' : '')
  return spaces + '\nimport ' + entry.id + '(' + parameters(entry).join(',') + ')\n' + entry.example
}

export function resolveImport(text: string, spaces: Space[], line: number) {
  const match = /^import\s+(\w+\.\w+)(?:\s*\(([^()]*)\))?(?:\s+as\s+([A-Za-z]\w*))?$/.exec(text)
  if (!match) fail(line, 'Use import algebra.commutator(V) as bracket.')
  const entry = library.find((e) => e.id === match[1])
  if (!entry) fail(line, 'Unknown library entry ' + match[1] + '.')
  const count = parameters(entry).length
  if (match[2] === undefined && spaces.length !== count)
    fail(line, 'Name the space arguments explicitly for ' + entry.id + '.')
  const slots =
    match[2] === undefined ? spaces.map((s) => s.name) : match[2].split(',').map((s) => s.trim())
  if (slots.length !== count) fail(line, entry.id + ' requires ' + count + ' space argument(s).')
  for (const key of slots) {
    const space = spaces.find((s) => s.name === key)
    if (!space) fail(line, 'Unknown space ' + key + '. Declare spaces before imports.')
    if (entry.dimension && entry.dimension !== space.dimension)
      fail(line, entry.id + ' requires dimension ' + entry.dimension + '.')
  }
  return { id: entry.id, source: definition(entry, slots, match[3]) }
}
