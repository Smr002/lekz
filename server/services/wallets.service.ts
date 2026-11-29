import { canCreateWallet, canManageWallet, isWalletVisibleTo } from '#shared/authorization/wallet-access'
import type { CreateWalletInput, UpdateWalletInput } from '#shared/schemas/wallet'
import type { WalletDto } from '#shared/types/wallet'
import { newId } from '#shared/utils/id'
import { useDb } from '../db/client'
import { reserveSeq } from '../repositories/households.repository'
import {
  findWallet,
  insertWallets,
  listVisibleWallets,
  updateWalletRow,
  type WalletRow,
} from '../repositories/wallets.repository'
import { appError } from '../utils/errors'
import { requireMembership } from './membership.service'

function toWalletDto(row: WalletRow): WalletDto {
  return {
    id: row.id,
    name: row.name,
    currency: row.currency,
    openingBalanceMinor: row.openingBalanceMinor,
    isShared: row.isShared,
    ownerId: row.ownerId,
    archivedAt: row.archivedAt?.toISOString() ?? null,
  }
}

export async function listWallets(userId: string, householdId: string): Promise<WalletDto[]> {
  await requireMembership(userId, householdId)
  return (await listVisibleWallets(householdId, userId)).map(toWalletDto)
}

export async function createWallet(userId: string, householdId: string, input: CreateWalletInput): Promise<WalletDto> {
  const role = await requireMembership(userId, householdId)
  if (!canCreateWallet(role, input.isShared)) throw appError('FORBIDDEN')

  return useDb().transaction(async (tx) => {
    const serverSeq = await reserveSeq(householdId, 1, tx)
    const [created] = await insertWallets(
      [
        {
          id: newId(),
          householdId,
          ownerId: input.isShared ? null : userId,
          name: input.name,
          currency: input.currency,
          openingBalanceMinor: input.openingBalanceMinor,
          isShared: input.isShared,
          serverSeq,
        },
      ],
      tx,
    )
    if (!created) throw appError('INTERNAL')
    return toWalletDto(created)
  })
}

export async function updateWallet(
  userId: string,
  householdId: string,
  walletId: string,
  input: UpdateWalletInput,
): Promise<WalletDto> {
  const role = await requireMembership(userId, householdId)
  const wallet = await findWallet(householdId, walletId)
  // Another user's private wallet looks like a missing one.
  if (!wallet || !isWalletVisibleTo(userId, wallet)) throw appError('NOT_FOUND')
  if (!canManageWallet(role, userId, wallet)) throw appError('FORBIDDEN')

  return useDb().transaction(async (tx) => {
    const serverSeq = await reserveSeq(householdId, 1, tx)
    const updated = await updateWalletRow(
      householdId,
      walletId,
      {
        serverSeq,
        name: input.name,
        openingBalanceMinor: input.openingBalanceMinor,
        archivedAt: input.archived === undefined ? undefined : input.archived ? new Date() : null,
      },
      tx,
    )
    if (!updated) throw appError('NOT_FOUND')
    return toWalletDto(updated)
  })
}
