import { and, eq, isNull, sql } from 'drizzle-orm'
import type { HouseholdRole } from '#shared/constants/roles'
import type { HouseholdSummary } from '#shared/types/household'
import { useDb, type DbExecutor } from '../db/client'
import { householdMembers, households, users } from '../db/schema'

export interface NewMember {
  householdId: string
  userId: string
  role: HouseholdRole
}

export async function insertMember(values: NewMember, executor: DbExecutor = useDb()): Promise<void> {
  await executor.insert(householdMembers).values(values)
}

export async function findMembership(householdId: string, userId: string, executor: DbExecutor = useDb()) {
  const [membership] = await executor
    .select({ role: householdMembers.role, removedAt: householdMembers.removedAt })
    .from(householdMembers)
    .where(and(eq(householdMembers.householdId, householdId), eq(householdMembers.userId, userId)))
  return membership
}

export async function listActiveHouseholds(userId: string, executor: DbExecutor = useDb()): Promise<HouseholdSummary[]> {
  return executor
    .select({
      id: households.id,
      name: households.name,
      baseCurrency: households.baseCurrency,
      role: householdMembers.role,
    })
    .from(householdMembers)
    .innerJoin(households, eq(households.id, householdMembers.householdId))
    .where(and(eq(householdMembers.userId, userId), isNull(householdMembers.removedAt)))
    .orderBy(households.createdAt)
}

/** Serializes concurrent work for one user until the surrounding transaction ends. */
export async function lockUser(userId: string, executor: DbExecutor): Promise<void> {
  await executor.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${userId}, 0))`)
}

export async function listMembersWithUsers(householdId: string, executor: DbExecutor = useDb()) {
  return executor
    .select({
      userId: householdMembers.userId,
      name: users.name,
      email: users.email,
      role: householdMembers.role,
      removedAt: householdMembers.removedAt,
    })
    .from(householdMembers)
    .innerJoin(users, eq(users.id, householdMembers.userId))
    .where(eq(householdMembers.householdId, householdId))
    .orderBy(householdMembers.joinedAt)
}

export async function setMemberRole(householdId: string, userId: string, role: HouseholdRole, executor: DbExecutor = useDb()) {
  await executor
    .update(householdMembers)
    .set({ role })
    .where(and(eq(householdMembers.householdId, householdId), eq(householdMembers.userId, userId)))
}

export async function markMemberRemoved(householdId: string, userId: string, executor: DbExecutor = useDb()) {
  await executor
    .update(householdMembers)
    .set({ removedAt: new Date() })
    .where(and(eq(householdMembers.householdId, householdId), eq(householdMembers.userId, userId)))
}

/** Joins, or rejoins after a removal: the old row is revived so history stays attached to the user. */
export async function upsertActiveMember(values: NewMember, executor: DbExecutor = useDb()): Promise<void> {
  await executor
    .insert(householdMembers)
    .values(values)
    .onConflictDoUpdate({
      target: [householdMembers.householdId, householdMembers.userId],
      set: { role: values.role, removedAt: null, joinedAt: new Date() },
    })
}
