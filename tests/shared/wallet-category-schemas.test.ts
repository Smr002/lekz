import { describe, expect, it } from 'vitest'
import { createCategorySchema, updateCategorySchema } from '#shared/schemas/category'
import { createWalletSchema, updateWalletSchema } from '#shared/schemas/wallet'

describe('createWalletSchema', () => {
  it('defaults the opening balance to zero and trims the name', () => {
    const parsed = createWalletSchema.parse({ name: ' Cash ', currency: 'EUR', isShared: true })
    expect(parsed).toEqual({ name: 'Cash', currency: 'EUR', isShared: true, openingBalanceMinor: 0 })
  })

  it('rejects unknown currencies, empty names and fractional minor units', () => {
    expect(createWalletSchema.safeParse({ name: 'A', currency: 'GBP', isShared: true }).success).toBe(false)
    expect(createWalletSchema.safeParse({ name: ' ', currency: 'ALL', isShared: true }).success).toBe(false)
    expect(createWalletSchema.safeParse({ name: 'A', currency: 'ALL', isShared: true, openingBalanceMinor: 1.5 }).success).toBe(false)
  })
})

describe('updateWalletSchema', () => {
  it('requires at least one field and ignores currency and sharing', () => {
    expect(updateWalletSchema.safeParse({}).success).toBe(false)
    const parsed = updateWalletSchema.parse({ name: 'New', currency: 'USD', isShared: false })
    expect(parsed).toEqual({ name: 'New' })
  })
})

describe('category schemas', () => {
  it('accepts a kind only on creation', () => {
    expect(createCategorySchema.safeParse({ name: 'Ushqim', kind: 'expense' }).success).toBe(true)
    expect(createCategorySchema.safeParse({ name: 'Ushqim', kind: 'other' }).success).toBe(false)
    expect(updateCategorySchema.parse({ name: ' Ushqim ', kind: 'income' })).toEqual({ name: 'Ushqim' })
  })
})
