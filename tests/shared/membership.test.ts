import { describe, expect, it } from 'vitest'
import { activeRole } from '#shared/authorization/membership'

describe('activeRole', () => {
  it('returns the role of an active member', () => {
    expect(activeRole({ role: 'member', removedAt: null })).toBe('member')
  })

  it('returns null for a removed member', () => {
    expect(activeRole({ role: 'admin', removedAt: new Date() })).toBeNull()
  })

  it('returns null when there is no membership', () => {
    expect(activeRole(undefined)).toBeNull()
  })
})
