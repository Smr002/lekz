import { describe, expect, it } from 'vitest'
import { canCreateWallet, canManageWallet, isWalletVisibleTo } from '#shared/authorization/wallet-access'

const ANA = 'ana-id'
const BOB = 'bob-id'
const sharedWallet = { isShared: true, ownerId: null }
const anaPrivateWallet = { isShared: false, ownerId: ANA }

describe('isWalletVisibleTo', () => {
  it('shows shared wallets to everyone and private wallets only to the owner', () => {
    expect(isWalletVisibleTo(BOB, sharedWallet)).toBe(true)
    expect(isWalletVisibleTo(ANA, anaPrivateWallet)).toBe(true)
    expect(isWalletVisibleTo(BOB, anaPrivateWallet)).toBe(false)
  })
})

describe('canManageWallet', () => {
  it('lets only admins manage shared wallets', () => {
    expect(canManageWallet('admin', ANA, sharedWallet)).toBe(true)
    expect(canManageWallet('member', ANA, sharedWallet)).toBe(false)
    expect(canManageWallet('viewer', ANA, sharedWallet)).toBe(false)
  })

  it('lets only the owner manage a private wallet, admins included', () => {
    expect(canManageWallet('member', ANA, anaPrivateWallet)).toBe(true)
    expect(canManageWallet('admin', BOB, anaPrivateWallet)).toBe(false)
    expect(canManageWallet('viewer', ANA, anaPrivateWallet)).toBe(false)
  })
})

describe('canCreateWallet', () => {
  it('follows the role matrix', () => {
    expect(canCreateWallet('admin', true)).toBe(true)
    expect(canCreateWallet('member', true)).toBe(false)
    expect(canCreateWallet('member', false)).toBe(true)
    expect(canCreateWallet('viewer', false)).toBe(false)
  })
})
