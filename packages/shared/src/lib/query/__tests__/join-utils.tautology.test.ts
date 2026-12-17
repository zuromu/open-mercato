/** @jest-environment node */
import { normalizeFilters } from '../join-utils'

describe('normalizeFilters tautology handling', () => {
  test.each([
    ['an empty alternative first', { $or: [{}, { a: 1 }] }],
    ['an empty alternative last', { $or: [{ a: 1 }, {}] }],
    ['an empty $and alternative', { $or: [{ $and: [] }, { a: 1 }] }],
    ['an empty alternative nested under $and', { $and: [{ $or: [{}, { a: 1 }] }] }],
    ['an empty alternative among several', { $or: [{}, { a: 1 }, { b: 2 }] }],
  ])('drops the restriction when $or has %s', (_name, filter) => {
    // TRUE OR (a = 1) is a tautology, so no filter restriction remains.
    expect(normalizeFilters(filter)).toEqual([])
  })

  test('keeps a shared restriction outside the tautological $or', () => {
    expect(normalizeFilters({ x: 1, $or: [{}, { a: 1 }] })).toEqual([
      { field: 'x', op: 'eq', value: 1 },
    ])
  })

  test('keeps an ordinary $or unchanged', () => {
    expect(normalizeFilters({ $or: [{ a: 1 }, { b: 2 }] })).toEqual([
      { field: 'a', op: 'eq', value: 1, orGroup: 'or_0' },
      { field: 'b', op: 'eq', value: 2, orGroup: 'or_1' },
    ])
  })

  test('an unrestricted filter still normalizes to no restriction', () => {
    expect(normalizeFilters({})).toEqual([])
  })
})
