import { describe, expect, it } from 'vitest'
import { can } from '#shared/authorization/can'

describe('can: role-based actions', () => {
  it('lets every role read the household', () => {
    expect(can('admin', 'household:read')).toBe(true)
    expect(can('member', 'household:read')).toBe(true)
    expect(can('viewer', 'household:read')).toBe(true)
  })

  it('restricts management actions to admins', () => {
    for (const action of ['household:manage-members', 'wallet:manage-shared', 'category:manage', 'budget:manage'] as const) {
      expect(can('admin', action)).toBe(true)
      expect(can('member', action)).toBe(false)
      expect(can('viewer', action)).toBe(false)
    }
  })

  it('lets admins and members, but not viewers, create transactions and private wallets', () => {
    for (const action of ['transaction:create', 'wallet:create-private'] as const) {
      expect(can('admin', action)).toBe(true)
      expect(can('member', action)).toBe(true)
      expect(can('viewer', action)).toBe(false)
    }
  })
})

describe('can: modifying transactions', () => {
  it.each(['transaction:update', 'transaction:delete'] as const)('%s on a shared transaction', (action) => {
    expect(can('admin', action, { isCreator: false })).toBe(true)
    expect(can('member', action, { isCreator: true })).toBe(true)
    expect(can('member', action, { isCreator: false })).toBe(false)
    expect(can('viewer', action, { isCreator: true })).toBe(false)
  })

  it.each(['transaction:update', 'transaction:delete'] as const)('%s on a private transaction', (action) => {
    expect(can('admin', action, { isPrivate: true, isCreator: false })).toBe(false)
    expect(can('admin', action, { isPrivate: true, isCreator: true })).toBe(true)
    expect(can('member', action, { isPrivate: true, isCreator: true })).toBe(true)
    expect(can('viewer', action, { isPrivate: true, isCreator: true })).toBe(false)
  })

  it('denies by default when the context is missing', () => {
    expect(can('member', 'transaction:update')).toBe(false)
    expect(can('admin', 'transaction:delete', { isPrivate: true })).toBe(false)
  })
})

describe('can: recurring rules', () => {
  it('lets admins and members create, but not viewers', () => {
    expect(can('admin', 'recurring:create')).toBe(true)
    expect(can('member', 'recurring:create')).toBe(true)
    expect(can('viewer', 'recurring:create')).toBe(false)
  })

  it('lets admins delete any shared rule and members only their own', () => {
    expect(can('admin', 'recurring:delete', { isCreator: false })).toBe(true)
    expect(can('member', 'recurring:delete', { isCreator: true })).toBe(true)
    expect(can('member', 'recurring:delete', { isCreator: false })).toBe(false)
    expect(can('admin', 'recurring:delete', { isCreator: false, isPrivate: true })).toBe(false)
  })
})
