import { DEFAULT_CATEGORIES, DEFAULT_WALLET } from '#shared/constants/defaults'
import { newId } from '#shared/utils/id'
import type { DbTransaction } from '../db/client'
import { insertCategories } from '../repositories/categories.repository'
import { reserveSeq } from '../repositories/households.repository'
import { insertWallets } from '../repositories/wallets.repository'

/** Gives a brand-new household the default categories and one shared cash wallet. */
export async function seedHouseholdDefaults(householdId: string, tx: DbTransaction): Promise<void> {
  const firstSeq = await reserveSeq(householdId, DEFAULT_CATEGORIES.length + 1, tx)
  await insertCategories(
    DEFAULT_CATEGORIES.map((category, index) => ({
      id: newId(),
      householdId,
      name: category.name,
      kind: category.kind,
      serverSeq: firstSeq + index,
    })),
    tx,
  )
  await insertWallets(
    [
      {
        id: newId(),
        householdId,
        ownerId: null,
        name: DEFAULT_WALLET.name,
        currency: DEFAULT_WALLET.currency,
        isShared: true,
        serverSeq: firstSeq + DEFAULT_CATEGORIES.length,
      },
    ],
    tx,
  )
}
