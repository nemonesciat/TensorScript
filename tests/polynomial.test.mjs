import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  parsePoly,
  plus,
  minus,
  partial,
  formatPoly,
  isZero,
  at,
  exactAt,
} from '../src/fields/polynomial.ts'

const xyz = ['x', 'y', 'z']
const parse = (s) => parsePoly(s, xyz)
const show = (p) => formatPoly(p, xyz)

test('integer polynomial syntax, sign precedence and canonical round trip', () => {
  const p = parse('-(x-y)^2 + z*-x - -2 + x^0')
  assert.equal(show(p), '-x^2 + 2*x*y - y^2 - x*z + 3')
  assert.equal(show(parse('-x^2 + (-x)^2')), '0')
  assert.equal(show(parse(show(p))), show(p))
  assert.equal(at(p, [0.5, 1, 2]), 1.75)
  assert.equal(show(partial(p, 2)), '-x')
  assert.equal(show(plus(p, minus(parse('1'), p))), '1')
})

test('exact evaluation above floating precision and commuting mixed partials', () => {
  const p = parse('9007199254740993*x^2*y*z + x*y^3')
  assert.equal(exactAt(p, [2n, 1n, -1n]), -9007199254740993n * 4n + 2n)
  const xy = partial(partial(p, 0), 1)
  const yx = partial(partial(p, 1), 0)
  assert.equal(show(xy), '3*y^2 + 18014398509481986*x*z')
  assert.ok(isZero(minus(xy, yx)))
  assert.equal(show(partial(parse('z^32'), 2)), '32*z^31')
})

test('only declared coordinates, dimensionally compatible inputs and explicit products', () => {
  assert.equal(formatPoly(parsePoly('u_1*v2', ['u_1', 'v2']), ['u_1', 'v2']), 'u_1*v2')
  for (const vars of [[], ['x', 'x'], ['a', 'b', 'c', 'd'], ['1a']])
    assert.throws(() => parsePoly('1', vars))
  for (const s of [
    '',
    'x^',
    'x^-1',
    'x^2^3',
    '3.5',
    'x/2',
    '2x',
    'x y',
    '(x',
    'x)',
    'foo()',
    'x.constructor',
  ])
    assert.throws(() => parse(s))
  assert.throws(() => plus(parse('x'), parsePoly('x', ['x'])))
  assert.throws(() => partial(parse('x'), 3))
  assert.throws(() => exactAt(parse('x'), [1n]))
  assert.throws(() => at(parse('x'), [1, 2, NaN]))
  assert.throws(() => at(parse('x^2'), [1e308, 0, 0]))
})

test('expansion stays within explicit parser and arithmetic bounds', () => {
  assert.throws(() => parse('x^33'), /exponent/)
  assert.throws(() => parse('x^32*y'), /degree/)
  assert.throws(() => parse('(1+x+y+z)^8'), /monomials/)
  assert.throws(() => parse('9'.repeat(128) + '+1'), /Coefficient/)
  assert.throws(() => parse('('.repeat(33) + 'x' + ')'.repeat(33)), /nested/)
  assert.throws(() => parse('-'.repeat(4096) + 'x'), /tokens/)
  assert.throws(() => exactAt(parse('x'), [10n ** 128n, 0n, 0n]), /Coordinate/)
})
