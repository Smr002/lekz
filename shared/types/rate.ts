import type { Currency } from '../constants/currencies'

export interface RateDto {
  id: string
  currency: Currency
  rateDate: string
  /** 1 unit of the currency in ALL, times 1,000,000. */
  rateMicro: number
}
