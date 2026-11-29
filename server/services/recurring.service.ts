import { can } from '#shared/authorization/can'
import { isWalletVisibleTo } from '#shared/authorization/wallet-access'
import { APP_TIME_ZONE, RECURRING_MAX_CATCH_UP } from '#shared/constants/recurring'
import { isoDateInZone } from '#shared/dates/month'
import { dueOccurrences } from '#shared/recurring/schedule'
import type { CreateRecurringInput } from '#shared/schemas/recurring'
import type { RecurringRuleDto } from '#shared/types/recurring'
import { newId } from '#shared/utils/id'
import { useDb } from '../db/client'
import { findCategory } from '../repositories/categories.repository'
import { lockHousehold, reserveSeq } from '../repositories/households.repository'
import {
  findRule,
  insertGeneratedTransactions,
  insertRule,
  listDueRules,
  listVisibleRules,
  setNextRun,
  softDeleteRule,
  type RecurringRow,
} from '../repositories/recurring.repository'
import { findWallet } from '../repositories/wallets.repository'
import { appError } from '../utils/errors'
import { requireMembership } from './membership.service'

export const todayInAlbania = (): string => isoDateInZone(new Date(), APP_TIME_ZONE)

function toDto(row: RecurringRow): RecurringRuleDto {
  return {
    id: row.id,
    walletId: row.walletId,
    categoryId: row.categoryId,
    type: row.type,
    amountMinor: row.amountMinor,
    note: row.note,
    isPrivate: row.isPrivate,
    frequency: row.frequency,
    startsOn: row.startsOn,
    endsOn: row.endsOn,
    nextRunOn: row.nextRunOn,
    createdBy: row.createdBy,
  }
}

/** Creates the transactions that are due for one rule. Safe to repeat: dates already created are skipped. */
async function generateForRule(ruleId: string, householdId: string, today: string): Promise<number> {
  return useDb().transaction(async (tx) => {
    await lockHousehold(householdId, tx)
    const rule = await findRule(householdId, ruleId, tx)
    const wallet = rule ? await findWallet(householdId, rule.walletId, tx) : undefined
    if (!rule || !wallet || wallet.archivedAt !== null) return 0

    const { dates, nextRunOn } = dueOccurrences(rule, today, RECURRING_MAX_CATCH_UP)
    if (dates.length === 0) return 0
    const firstSeq = await reserveSeq(householdId, dates.length, tx)
    await insertGeneratedTransactions(
      dates.map((occurredOn, index) => ({
        id: newId(),
        householdId,
        walletId: rule.walletId,
        categoryId: rule.categoryId,
        type: rule.type,
        amountMinor: rule.amountMinor,
        note: rule.note,
        occurredOn,
        isPrivate: wallet.isShared && rule.isPrivate,
        createdBy: rule.createdBy,
        updatedBy: rule.createdBy,
        recurringRuleId: rule.id,
        serverSeq: firstSeq + index,
      })),
      tx,
    )
    await setNextRun(rule.id, nextRunOn, tx)
    return dates.length
  })
}

export async function generateDue(householdId: string | null, today: string = todayInAlbania()): Promise<number> {
  let generated = 0
  for (const rule of await listDueRules(today, householdId)) generated += await generateForRule(rule.id, rule.householdId, today)
  return generated
}

export async function listRules(userId: string, householdId: string): Promise<RecurringRuleDto[]> {
  await requireMembership(userId, householdId)
  return (await listVisibleRules(householdId, userId)).map(toDto)
}

export async function createRule(userId: string, householdId: string, input: CreateRecurringInput): Promise<RecurringRuleDto> {
  const role = await requireMembership(userId, householdId)
  if (!can(role, 'recurring:create')) throw appError('FORBIDDEN')

  const wallet = await findWallet(householdId, input.walletId)
  if (!wallet || wallet.archivedAt !== null || !isWalletVisibleTo(userId, wallet)) throw appError('VALIDATION_FAILED', 'Wallet unavailable')
  if (input.categoryId) {
    const category = await findCategory(householdId, input.categoryId)
    if (category?.kind !== input.type) throw appError('VALIDATION_FAILED', 'Category does not match the type')
  }

  const row = await insertRule({
    id: newId(),
    householdId,
    ...input,
    isPrivate: wallet.isShared && input.isPrivate,
    nextRunOn: input.startsOn,
    createdBy: userId,
  })
  await generateForRule(row.id, householdId, todayInAlbania())
  return toDto((await findRule(householdId, row.id)) ?? row)
}

export async function deleteRule(userId: string, householdId: string, ruleId: string): Promise<void> {
  const role = await requireMembership(userId, householdId)
  const rule = await findRule(householdId, ruleId)
  const wallet = rule ? await findWallet(householdId, rule.walletId) : undefined
  // Another user's private rule looks like a missing one.
  if (!rule || !wallet || !isWalletVisibleTo(userId, wallet) || (rule.isPrivate && rule.createdBy !== userId)) throw appError('NOT_FOUND')
  if (!can(role, 'recurring:delete', { isCreator: rule.createdBy === userId, isPrivate: rule.isPrivate })) throw appError('FORBIDDEN')
  await softDeleteRule(ruleId)
}
