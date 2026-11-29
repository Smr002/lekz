import { and, asc, eq, gt, isNull, lte } from 'drizzle-orm'
import { useDb, type DbExecutor } from '../db/client'
import { categories } from '../db/schema'

export type CategoryRow = typeof categories.$inferSelect
export type NewCategory = typeof categories.$inferInsert
export type CategoryPatch = Partial<Pick<CategoryRow, 'name' | 'deletedAt'>> & { serverSeq: number }

export async function insertCategories(rows: NewCategory[], executor: DbExecutor = useDb()): Promise<CategoryRow[]> {
  return executor.insert(categories).values(rows).returning()
}

export async function listCategories(householdId: string, executor: DbExecutor = useDb()) {
  return executor
    .select()
    .from(categories)
    .where(and(eq(categories.householdId, householdId), isNull(categories.deletedAt)))
    .orderBy(asc(categories.createdAt))
}

export async function findCategory(householdId: string, categoryId: string, executor: DbExecutor = useDb()) {
  const [category] = await executor
    .select()
    .from(categories)
    .where(and(eq(categories.householdId, householdId), eq(categories.id, categoryId), isNull(categories.deletedAt)))
  return category
}

export async function updateCategoryRow(
  householdId: string,
  categoryId: string,
  patch: CategoryPatch,
  executor: DbExecutor = useDb(),
) {
  const [category] = await executor
    .update(categories)
    .set(patch)
    .where(and(eq(categories.householdId, householdId), eq(categories.id, categoryId)))
    .returning()
  return category
}

/** Rows changed in (cursor, maxSeq], deleted ones included so clients learn about tombstones. */
export async function listCategoriesForPull(
  householdId: string,
  cursor: number,
  maxSeq: number,
  limit: number,
  executor: DbExecutor = useDb(),
): Promise<CategoryRow[]> {
  return executor
    .select()
    .from(categories)
    .where(and(eq(categories.householdId, householdId), gt(categories.serverSeq, cursor), lte(categories.serverSeq, maxSeq)))
    .orderBy(asc(categories.serverSeq))
    .limit(limit)
}
