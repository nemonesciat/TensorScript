import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import ts from 'typescript'

test('the portable language has local imports and no runtime import cycles', () => {
  const root = 'src/language/'
  const graph = new Map()
  for (const file of readdirSync(root).filter((f) => f.endsWith('.ts'))) {
    const ast = ts.createSourceFile(file, readFileSync(root + file, 'utf8'), ts.ScriptTarget.Latest)
    const edges = []
    for (const node of ast.statements) {
      if (!(ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) || !node.moduleSpecifier)
        continue
      const path = node.moduleSpecifier.text
      assert.match(path, /^\.\/[\w-]+\.ts$/, file + ' depends on ' + path)
      if (node.importClause?.isTypeOnly || node.isTypeOnly) continue
      edges.push(path.slice(2))
    }
    graph.set(file, edges)
  }
  const visited = new Set()
  function visit(file, path) {
    assert.ok(!path.includes(file), [...path, file].join(' -> '))
    if (visited.has(file)) return
    for (const dep of graph.get(file)) visit(dep, [...path, file])
    visited.add(file)
  }
  for (const file of graph.keys()) visit(file, [])
})
