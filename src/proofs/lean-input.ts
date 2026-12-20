import { compile } from '../core.ts'
// Parse data only. Never execute supplied tactics, macros or imports.
export function leanInput(text: string) {
  const out: string[] = [],
    names = new Set<string>()
  let size = 0
  for (const line of text.split(/\r?\n/)) {
    const s = line.replace(/--.*/, '').trim()
    if (!s) continue
    const eq = /^example\s*:\s*(\w+)\s*=\s*(\w+)\s*:=\s*by decide$/.exec(s)
    if (eq && names.has(eq[1]) && names.has(eq[2])) {
      out.push('assert ' + eq[1] + ' = ' + eq[2])
      continue
    }
    const m =
      /^def\s+([A-Za-z][A-Za-z0-9_]*)\s*:\s*List\s+\(List Int\)\s*:=\s*(\[[\d,\s[\]\-]+\])$/.exec(s)
    if (!m || names.has(m[1]))
      throw Error(
        'Expected a distinct literal List (List Int) definition or a closed equality by decide.',
      )
    const rows = JSON.parse(m[2])
    if (!size) size = rows.length
    if (
      size < 2 ||
      size > 8 ||
      rows.length !== size ||
      !rows.every(
        (row: unknown) =>
          Array.isArray(row) && row.length === size && row.every(Number.isSafeInteger),
      )
    )
      throw Error('Expected matching square matrices of safe integers, dimensions 2–8.')
    names.add(m[1])
    out.push(m[1] + ' : Imported -> Imported = matrix(' + rows.flat().join(',') + ')')
  }
  if (!size) throw Error('No matrix declarations.')
  const src = 'space Imported = ' + size + '\n' + out.join('\n') + '\n'
  compile(src)
  return src
}
