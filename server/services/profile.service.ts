import type { SetIncomeInput } from '#shared/schemas/profile'
import type { IncomeDto } from '#shared/types/profile'
import { findIncome, updateIncome } from '../repositories/profile.repository'
import { appError } from '../utils/errors'

/** Only the signed-in person ever reads or writes their own income. */
export async function getIncome(userId: string): Promise<IncomeDto> {
  const income = await findIncome(userId)
  if (!income) throw appError('NOT_FOUND')
  return income
}

export async function setIncome(userId: string, input: SetIncomeInput): Promise<IncomeDto> {
  await updateIncome(userId, input)
  return getIncome(userId)
}
