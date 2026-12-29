import { geometry, proposals } from '../../src/discoveryGeometry.ts'
const words = proposals(['L', 'R'], 3)
const d = [],
  base = geometry([], d).sum
console.log('a,b,base,first,second,joint,synergy,near,diameter,positive,strict')
for (const a of words)
  for (const b of words)
    if (a < b) {
      const u = [],
        v = [],
        w = [],
        first = geometry([a], u).sum,
        second = geometry([b], v).sum
      const { sum, near, diameter } = geometry([a, b], w)
      console.log(
        [
          a,
          b,
          base,
          first,
          second,
          sum,
          first + second - base - sum,
          near,
          diameter,
          d.filter((z, i) => u[i] + v[i] > z + w[i]).length,
          d.filter((z, i) => u[i] === z && v[i] === z && w[i] < z).length,
        ].join(','),
      )
    }
