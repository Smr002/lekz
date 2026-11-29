import { describe, expect, it } from 'vitest'
import type { TransactionChange } from '#shared/schemas/transaction'
import { decideChange, type ChangeContext } from '../../server/services/sync-rules'

const HOUSEHOLD = 'h1'
const WALLET = 'w1'
const ANA = 'ana'
const BOB = 'bob'

const change: TransactionChange = {
  id: 't1',
  walletId: WALLET,
  categoryId: null,
  type: 'expense',
  amountMinor: 100,
  note: null,
  occurredOn: '2026-11-29',
  isPrivate: false,
  deleted: false,
}
const sharedWallet = { isShared: true, ownerId: null, archived: false }
const existing = { householdId: HOUSEHOLD, walletId: WALLET, createdBy: ANA, isPrivate: false, deleted: false }

function context(overrides: Partial<ChangeContext> = {}): ChangeContext {
  return {
    role: 'member',
    userId: ANA,
    householdId: HOUSEHOLD,
    change,
    existing: null,
    wallet: sharedWallet,
    categoryKind: null,
    ...overrides,
  }
}

describe('decideChange: new rows', () => {
  it('inserts into a shared wallet', () => {
    expect(decideChange(context())).toEqual({ kind: 'insert', isPrivate: false })
  })

  it('rejects viewers', () => {
    expect(decideChange(context({ role: 'viewer' }))).toEqual({ kind: 'reject', reason: 'FORBIDDEN' })
  })

  it('rejects missing, archived and foreign private wallets', () => {
    for (const wallet of [null, { ...sharedWallet, archived: true }, { isShared: false, ownerId: BOB, archived: false }]) {
      expect(decideChange(context({ wallet }))).toEqual({ kind: 'reject', reason: 'WALLET_UNAVAILABLE' })
    }
  })

  it('ignores the private flag inside a private wallet', () => {
    const wallet = { isShared: false, ownerId: ANA, archived: false }
    const decision = decideChange(context({ wallet, change: { ...change, isPrivate: true } }))
    expect(decision).toEqual({ kind: 'insert', isPrivate: false })
  })

  it('requires the category kind to match the transaction type', () => {
    const withCategory = { ...change, categoryId: 'c1' }
    expect(decideChange(context({ change: withCategory, categoryKind: 'expense' })).kind).toBe('insert')
    expect(decideChange(context({ change: withCategory, categoryKind: 'income' }))).toEqual({ kind: 'reject', reason: 'CATEGORY_MISMATCH' })
    expect(decideChange(context({ change: withCategory, categoryKind: null }))).toEqual({ kind: 'reject', reason: 'CATEGORY_MISMATCH' })
  })

  it('rejects deleting a row the server never saw', () => {
    expect(decideChange(context({ change: { ...change, deleted: true } }))).toEqual({ kind: 'reject', reason: 'NOT_FOUND' })
  })
})

describe('decideChange: existing rows', () => {
  it('rejects an id that belongs to another household', () => {
    expect(decideChange(context({ existing: { ...existing, householdId: 'other' } }))).toEqual({ kind: 'reject', reason: 'ID_CONFLICT' })
  })

  it('lets the creator update and delete, and an admin touch shared rows', () => {
    expect(decideChange(context({ existing })).kind).toBe('update')
    expect(decideChange(context({ existing, change: { ...change, deleted: true } })).kind).toBe('delete')
    expect(decideChange(context({ existing, userId: BOB, role: 'admin' })).kind).toBe('update')
  })

  it('stops a member from editing someone else\'s row', () => {
    expect(decideChange(context({ existing, userId: BOB }))).toEqual({ kind: 'reject', reason: 'FORBIDDEN' })
  })

  it('lets a tombstone win over an edit', () => {
    expect(decideChange(context({ existing: { ...existing, deleted: true } }))).toEqual({ kind: 'reject', reason: 'DELETED' })
  })

  it('hides private rows of others, even from admins', () => {
    const privateRow = { ...existing, isPrivate: true }
    expect(decideChange(context({ existing: privateRow, userId: BOB, role: 'admin' }))).toEqual({ kind: 'reject', reason: 'NOT_FOUND' })
  })

  it('refuses to move a row to another wallet or to make a shared row private', () => {
    expect(decideChange(context({ existing, change: { ...change, walletId: 'w2' } }))).toEqual({ kind: 'reject', reason: 'WALLET_IMMUTABLE' })
    expect(decideChange(context({ existing, change: { ...change, isPrivate: true } }))).toEqual({ kind: 'reject', reason: 'PRIVACY_LOCKED' })
  })

  it('lets a private row become visible again', () => {
    const privateRow = { ...existing, isPrivate: true }
    expect(decideChange(context({ existing: privateRow }))).toEqual({ kind: 'update', isPrivate: false })
  })
})
