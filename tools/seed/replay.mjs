// Independent row-permutation enumeration supplied by boards.py on stdin.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {compileSeed} from '../../src/seed.ts'
const lib=JSON.parse(readFileSync(0,'utf8'))
assert.equal(new Set(lib.map(t=>t.join(''))).size,576)
const counts={}
for(const t of lib){
 const clues=t.map((v,k)=>[k>>2,k%4,v])
 const a=compileSeed({family:'latin4',clues})
 assert.deepEqual(a.table,t)
 assert.equal(a.verifiedProducts,128)
 const s=a.seed.clues
 assert.equal(lib.filter(u=>s.every(([i,j,v])=>u[i*4+j]===v)).length,1)
 for(const [r,ids] of [[2,a.panels.distance2],[3,a.panels.distance3]]){
  assert.equal(ids.length,4*r)
  assert(lib.every(u=>u===t||ids.filter(k=>u[k]!==t[k]).length>=r))
 }
 counts[s.length]=(counts[s.length]||0)+1
}
assert.deepEqual(counts,{4:432,5:144})
console.log('Checked 576 tables, 73728 ordered triple evaluations, seed uniqueness and noisy panels.')
