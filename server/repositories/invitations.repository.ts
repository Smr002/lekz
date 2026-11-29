import { and, desc, eq, gt, isNull } from 'drizzle-orm'
import { useDb, type DbExecutor } from '../db/client'
import { householdInvitations, households } from '../db/schema'

export type InvitationRow = typeof householdInvitations.$inferSelect
export type NewInvitation = typeof householdInvitations.$inferInsert

const isOpen = () =>
  and(
    isNull(householdInvitations.usedAt),
    isNull(householdInvitations.revokedAt),
    gt(householdInvitations.expiresAt, new Date()),
  )

export async function insertInvitation(values: NewInvitation, executor: DbExecutor = useDb()): Promise<InvitationRow> {
  const [row] = await executor.insert(householdInvitations).values(values).returning()
  if (!row) throw new Error('Invitation insert returned no row')
  return row
}

export async function listOpenInvitations(householdId: string, executor: DbExecutor = useDb()) {
  return executor
    .select()
    .from(householdInvitations)
    .where(and(eq(householdInvitations.householdId, householdId), isOpen()))
    .orderBy(desc(householdInvitations.createdAt))
}

export async function revokeInvitationRow(householdId: string, invitationId: string, executor: DbExecutor = useDb()) {
  const rows = await executor
    .update(householdInvitations)
    .set({ revokedAt: new Date() })
    .where(and(eq(householdInvitations.householdId, householdId), eq(householdInvitations.id, invitationId), isOpen()))
    .returning({ id: householdInvitations.id })
  return rows.length > 0
}

export async function findOpenInvitationByHash(tokenHash: string, executor: DbExecutor = useDb()) {
  const [row] = await executor
    .select({
      id: householdInvitations.id,
      householdId: householdInvitations.householdId,
      role: householdInvitations.role,
      householdName: households.name,
    })
    .from(householdInvitations)
    .innerJoin(households, eq(households.id, householdInvitations.householdId))
    .where(and(eq(householdInvitations.tokenHash, tokenHash), isOpen()))
  return row
}

/** Single use: only one concurrent caller gets `true`. */
export async function consumeInvitation(invitationId: string, userId: string, executor: DbExecutor = useDb()) {
  const rows = await executor
    .update(householdInvitations)
    .set({ usedAt: new Date(), usedBy: userId })
    .where(and(eq(householdInvitations.id, invitationId), isOpen()))
    .returning({ id: householdInvitations.id })
  return rows.length > 0
}
