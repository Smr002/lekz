import type { Currency } from '../constants/currencies'
import type { HouseholdRole } from '../constants/roles'

export interface HouseholdSummary {
  id: string
  name: string
  baseCurrency: Currency
  role: HouseholdRole
}
