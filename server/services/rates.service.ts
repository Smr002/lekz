import { can } from '#shared/authorization/can'
import type { SetRateInput } from '#shared/schemas/rate'
import type { RateDto } from '#shared/types/rate'
import { newId } from '#shared/utils/id'
import { useDb } from '../db/client'
import { reserveSeq } from '../repositories/households.repository'
import { findRate, insertRate, updateRateValue, type RateRow } from '../repositories/rates.repository'
import { appError } from '../utils/errors'
import { requireMembership } from './membership.service'

export function toRateDto(row: RateRow): RateDto {
  return { id: row.id, currency: row.currency, rateDate: row.rateDate, rateMicro: row.rateMicro }
}

/** Sets the rate for one currency and day; entering it again for the same day replaces it. */
export async function setRate(userId: string, householdId: string, input: SetRateInput): Promise<RateDto> {
  const role = await requireMembership(userId, householdId)
  if (!can(role, 'rates:manage')) throw appError('FORBIDDEN')
  const currency = input.currency as RateRow['currency']

  return useDb().transaction(async (tx) => {
    const serverSeq = await reserveSeq(householdId, 1, tx)
    const existing = await findRate(householdId, currency, input.rateDate, tx)
    const row = existing
      ? await updateRateValue(existing.id, input.rateMicro, serverSeq, tx)
      : await insertRate({ id: newId(), householdId, currency, rateDate: input.rateDate, rateMicro: input.rateMicro, serverSeq }, tx)
    return toRateDto(row)
  })
}
