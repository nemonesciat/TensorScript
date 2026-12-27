import { cohomology } from './cohomology.ts'

// Closed integer obligations after clearing positive denominators. No user expressions enter Lean.
export function cohomologyLean(source: string) {
  const report = cohomology(source)
  const lines = [
    '-- Concrete frame identities only. Excludes probes, comparison maps and homotopies.',
  ]
  function row(v: string[]) {
    const fractions = v.map((s) => s.split('/').map(BigInt))
    const d = fractions.reduce((p, [, q = 1n]) => p * q, 1n)
    return { d, nums: fractions.map(([p, q = 1n]) => p * (d / q)) }
  }
  function check(
    label: string,
    a: string[][],
    b: string[][],
    expected: (i: number, j: number) => number | string,
  ) {
    const cols = b[0].map((_, j) => row(b.map((r) => r[j])))
    a.forEach((v, i) => {
      const x = row(v)
      cols.forEach((y, j) => {
        const target = row([String(expected(i, j))])
        const sum = x.nums.map((n, k) => '(' + n + ') * (' + y.nums[k] + ')').join(' + ')
        lines.push(
          'theorem ' +
            label +
            '_' +
            i +
            '_' +
            j +
            ' : (' +
            sum +
            ' : Int) * ' +
            target.d +
            ' = (' +
            target.nums[0] * x.d * y.d +
            ') := by decide',
        )
      })
    })
  }
  report.complexes.forEach((c, k) => {
    lines.push('-- ' + c.name)
    c.degrees.forEach((h, i) => {
      const tag = 'C' + k + '_degree' + i
      check(tag + '_inverse', h.inverse, h.frame, (u, v) => Number(u === v))
      if (h.differential.length) {
        const next = c.degrees[i + 1]
        check(
          tag + '_normal',
          h.differential,
          h.frame,
          (u, v) => next.boundaries[v - h.kernel.length]?.[u] ?? 0,
        )
        if (next.differential.length)
          check(tag + '_square', next.differential, h.differential, () => 0)
      }
    })
  })
  return lines.join('\n') + '\n'
}
