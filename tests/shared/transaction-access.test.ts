import { describe, expect, it } from 'vitest'
import { isTransactionVisibleTo } from '#shared/authorization/transaction-access'
import { transactionChangeSchema } from '#shared/schemas/transaction'

const ANA = 'ana'
const BOB = 'bob'
const shared = { isShared: true, ownerId: null }
const anaPrivateWallet = { isShared: false, ownerId: ANA }

describe('isTransactionVisibleTo', () => {
  it('shows ordinary shared transactions to every member', () => {
    expect(isTransactionVisibleTo(BOB, { isPrivate: false, createdBy: ANA }, shared)).toBe(true)
  })

  it('hides a private transaction from everyone but its creator', () => {
    expect(isTransactionVisibleTo(BOB, { isPrivate: true, createdBy: ANA }, shared)).toBe(false)
    expect(isTransactionVisibleTo(ANA, { isPrivate: true, createdBy: ANA }, shared)).toBe(true)
  })

  it('hides everything in a private wallet from other users', () => {
    expect(isTransactionVisibleTo(BOB, { isPrivate: false, createdBy: ANA }, anaPrivateWallet)).toBe(false)
    expect(isTransactionVisibleTo(ANA, { isPrivate: false, createdBy: ANA }, anaPrivateWallet)).toBe(true)
  })
})

describe('transactionChangeSchema', () => {
  const valid = {
    id: '01a22827-9714-70b8-98ff-dede6626eea9',
    walletId: '01a22827-9714-70b8-98ff-dede6626eea9',
    categoryId: null,
    type: 'expense',
    amountMinor: 30000,
    note: ' kafe ',
    occurredOn: '2026-11-29',
    isPrivate: false,
    deleted: false,
  }

  it('trims the note and accepts a valid change', () => {
    expect(transactionChangeSchema.parse(valid).note).toBe('kafe')
  })

  it('rejects zero or fractional amounts and impossible dates', () => {
    expect(transactionChangeSchema.safeParse({ ...valid, amountMinor: 0 }).success).toBe(false)
    expect(transactionChangeSchema.safeParse({ ...valid, amountMinor: 1.5 }).success).toBe(false)
    expect(transactionChangeSchema.safeParse({ ...valid, occurredOn: '2026-13-40' }).success).toBe(false)
  })
})
