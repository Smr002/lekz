import { eq } from 'drizzle-orm'
import { useDb, type DbExecutor } from '../db/client'
import { households } from '../db/schema'

export interface NewHousehold {
  id: string
  name: string
  createdBy: string
}

export async function insertHousehold(values: NewHousehold, executor: DbExecutor = useDb()): Promise<void> {
  await executor.insert(households).values(values)
}

export async function findHouseholdById(householdId: string, executor: DbExecutor = useDb()) {
  const [household] = await executor.select().from(households).where(eq(households.id, householdId))
  return household
}
