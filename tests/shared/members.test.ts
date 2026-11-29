import { describe, expect, it } from 'vitest'
import { canRemoveMember, wouldLeaveNoAdmin, type MemberState } from '#shared/authorization/members'

const member = (userId: string, role: MemberState['role'], removedAt: Date | null = null): MemberState => ({ userId, role, removedAt })

describe('wouldLeaveNoAdmin', () => {
  it('blocks demoting or removing the only admin', () => {
    const members = [member('a', 'admin'), member('b', 'member')]
    expect(wouldLeaveNoAdmin(members, 'a', 'member')).toBe(true)
    expect(wouldLeaveNoAdmin(members, 'a', null)).toBe(true)
  })

  it('allows it when another active admin remains', () => {
    const members = [member('a', 'admin'), member('b', 'admin')]
    expect(wouldLeaveNoAdmin(members, 'a', 'viewer')).toBe(false)
    expect(wouldLeaveNoAdmin(members, 'a', null)).toBe(false)
  })

  it('does not count removed admins', () => {
    const members = [member('a', 'admin'), member('b', 'admin', new Date())]
    expect(wouldLeaveNoAdmin(members, 'a', null)).toBe(true)
  })

  it('never blocks changes to non-admins or keeping the admin role', () => {
    const members = [member('a', 'admin'), member('b', 'member')]
    expect(wouldLeaveNoAdmin(members, 'b', null)).toBe(false)
    expect(wouldLeaveNoAdmin(members, 'a', 'admin')).toBe(false)
  })
})

describe('canRemoveMember', () => {
  it('lets admins remove anyone and members remove only themselves', () => {
    expect(canRemoveMember('admin', 'a', 'b')).toBe(true)
    expect(canRemoveMember('member', 'b', 'b')).toBe(true)
    expect(canRemoveMember('member', 'b', 'c')).toBe(false)
    expect(canRemoveMember('viewer', 'v', 'a')).toBe(false)
  })
})
