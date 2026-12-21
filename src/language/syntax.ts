import { ordered, fail, type Op, type Slots, type Space } from './types.ts'
export const legacyOps = ['matrix', 'vector', 'apply', 'add', 'sub', 'compose']
export const operations: Op[] = [
  'tensor',
  'ord',
  'primePart',
  'matrix',
  'vector',
  'apply',
  'add',
  'sub',
  'compose',
  'scalar',
  'covector',
  'pair',
  'trace',
  'mul',
  'div',
  'asRow',
  'asColumn',
  'pull',
  'outer',
]
export function checkName(name: string, line: number) {
  if (!/^[A-Za-z]\w{0,31}$/.test(name) || name === 'assert')
    fail(
      line,
      'Use a unique ASCII name starting with a letter, at most 32 characters. The word assert is reserved.',
    )
}

export function annotation(text: string, line: number, spaces: Space[]): Slots {
  const parts = text.split(/\s*->\s*/)
  const space = (s: string) => {
    if (!spaces.some((p) => p.name === s))
      fail(line, 'Unknown space ' + s + '. Declare it above the calculations.')
    return s
  }
  if (text.startsWith('[') && text.endsWith(']')) {
    const axes = text.slice(1, -1).trim().split(/\s+/)
    for (const a of axes) space(a.endsWith('*') ? a.slice(0, -1) : a)
    return ordered(axes)
  }
  if (parts.length === 2) return { lower: space(parts[0]), upper: space(parts[1]) }
  if (text === 'Int') return { upper: null, lower: null }
  return text.endsWith('*')
    ? { upper: null, lower: space(text.slice(0, -1)) }
    : { upper: space(text), lower: null }
}
