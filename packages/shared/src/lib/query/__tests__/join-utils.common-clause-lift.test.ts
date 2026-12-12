/** @jest-environment node */
import { normalizeFilters } from '../join-utils'

describe('normalizeFilters common-clause lift keeps $or semantics (#12276)', () => {
  test('keeps only the shared clause when another disjunct is the shared clause itself', () => {
    expect(normalizeFilters({ $or: [{ assignee: 'me' }, { owner: 'me' }], owner: 'me' })).toEqual([
      { field: 'owner', op: 'eq', value: 'me' },
    ])
  })

  test('treats an empty $or alternative as unconstrained instead of dropping it', () => {
    expect(normalizeFilters({ $or: [{}, { status: 'open' }] })).toEqual([])
  })

  test('keeps an unconstrained alternative inside an $and as no extra constraint', () => {
    expect(
      normalizeFilters({ $and: [{ kind: 'person' }, { $or: [{}, { status: 'open' }] }] }),
    ).toEqual([{ field: 'kind', op: 'eq', value: 'person' }])
  })

  test('still lifts a clause shared by every real alternative', () => {
    expect(normalizeFilters({ $or: [{ a: 1 }, { a: 1, b: 2 }] })).toEqual([
      { field: 'a', op: 'eq', value: 1 },
    ])
  })

  test('still emits or groups when no alternative is unconstrained', () => {
    expect(normalizeFilters({ $or: [{ a: 1 }, { b: 2 }], c: 3 })).toEqual([
      { field: 'c', op: 'eq', value: 3 },
      { field: 'a', op: 'eq', value: 1, orGroup: 'or_0' },
      { field: 'b', op: 'eq', value: 2, orGroup: 'or_1' },
    ])
  })
})
