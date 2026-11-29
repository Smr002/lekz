import type { Currency } from '../constants/currencies'

export interface WalletDto {
  id: string
  name: string
  currency: Currency
  openingBalanceMinor: number
  isShared: boolean
  ownerId: string | null
  archivedAt: string | null
}
