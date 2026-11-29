import type { HouseholdSummary } from '#shared/types/household'
import { newId } from '#shared/utils/id'
import { useDb, type DbTransaction } from '../db/client'
import { insertMember, listActiveHouseholds, lockUser } from '../repositories/household-members.repository'
import { findHouseholdById, insertHousehold } from '../repositories/households.repository'
import { appError } from '../utils/errors'
import { seedHouseholdDefaults } from './household-seed.service'
import { requireMembership } from './membership.service'

export interface HouseholdOwner {
  id: string
  name: string
}

async function createHouseholdWithDefaults(ownerId: string, name: string, tx: DbTransaction): Promise<string> {
  const householdId = newId()
  await insertHousehold({ id: householdId, name, createdBy: ownerId }, tx)
  await insertMember({ householdId, userId: ownerId, role: 'admin' }, tx)
  await seedHouseholdDefaults(householdId, tx)
  return householdId
}

/** Idempotent: creates a household named after the user only when they have no active one. */
export async function ensureDefaultHousehold(owner: HouseholdOwner): Promise<void> {
  await useDb().transaction(async (tx) => {
    await lockUser(owner.id, tx)
    if ((await listActiveHouseholds(owner.id, tx)).length > 0) return
    await createHouseholdWithDefaults(owner.id, owner.name, tx)
  })
}

export async function createHouseholdForUser(ownerId: string, name: string): Promise<HouseholdSummary> {
  return useDb().transaction(async (tx) => {
    const id = await createHouseholdWithDefaults(ownerId, name, tx)
    const household = await findHouseholdById(id, tx)
    if (!household) throw appError('INTERNAL')
    return { id, name: household.name, baseCurrency: household.baseCurrency, role: 'admin' }
  })
}

export async function listHouseholdsForUser(user: HouseholdOwner): Promise<HouseholdSummary[]> {
  // Self-heals a user whose signup hook did not complete.
  await ensureDefaultHousehold(user)
  return listActiveHouseholds(user.id)
}

export async function getHouseholdForMember(userId: string, householdId: string): Promise<HouseholdSummary> {
  const role = await requireMembership(userId, householdId)
  const household = await findHouseholdById(householdId)
  if (!household) throw appError('NOT_FOUND')
  return { id: household.id, name: household.name, baseCurrency: household.baseCurrency, role }
}
