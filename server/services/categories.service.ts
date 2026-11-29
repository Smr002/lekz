import { can } from '#shared/authorization/can'
import type { CreateCategoryInput, UpdateCategoryInput } from '#shared/schemas/category'
import type { CategoryDto } from '#shared/types/category'
import { newId } from '#shared/utils/id'
import { useDb, type DbTransaction } from '../db/client'
import {
  findCategory,
  insertCategories,
  listCategories as listCategoryRows,
  updateCategoryRow,
  type CategoryPatch,
  type CategoryRow,
} from '../repositories/categories.repository'
import { reserveSeq } from '../repositories/households.repository'
import { isUniqueViolation } from '../utils/db-errors'
import { appError } from '../utils/errors'
import { requireMembership } from './membership.service'

function toCategoryDto(row: CategoryRow): CategoryDto {
  return { id: row.id, name: row.name, kind: row.kind }
}

async function requireCategoryManager(userId: string, householdId: string): Promise<void> {
  const role = await requireMembership(userId, householdId)
  if (!can(role, 'category:manage')) throw appError('FORBIDDEN')
}

/** Runs a category write in one transaction and turns a duplicate name into CONFLICT. */
async function writeCategory<Result>(
  householdId: string,
  write: (serverSeq: number, tx: DbTransaction) => Promise<Result>,
): Promise<Result> {
  try {
    return await useDb().transaction(async (tx) => write(await reserveSeq(householdId, 1, tx), tx))
  } catch (error) {
    if (isUniqueViolation(error)) throw appError('CONFLICT')
    throw error
  }
}

export async function listCategories(userId: string, householdId: string): Promise<CategoryDto[]> {
  await requireMembership(userId, householdId)
  return (await listCategoryRows(householdId)).map(toCategoryDto)
}

export async function createCategory(
  userId: string,
  householdId: string,
  input: CreateCategoryInput,
): Promise<CategoryDto> {
  await requireCategoryManager(userId, householdId)
  return writeCategory(householdId, async (serverSeq, tx) => {
    const [created] = await insertCategories([{ id: newId(), householdId, ...input, serverSeq }], tx)
    if (!created) throw appError('INTERNAL')
    return toCategoryDto(created)
  })
}

async function patchCategory(
  userId: string,
  householdId: string,
  categoryId: string,
  buildPatch: (serverSeq: number) => CategoryPatch,
): Promise<CategoryRow> {
  await requireCategoryManager(userId, householdId)
  if (!(await findCategory(householdId, categoryId))) throw appError('NOT_FOUND')
  return writeCategory(householdId, async (serverSeq, tx) => {
    const updated = await updateCategoryRow(householdId, categoryId, buildPatch(serverSeq), tx)
    if (!updated) throw appError('NOT_FOUND')
    return updated
  })
}

export async function renameCategory(
  userId: string,
  householdId: string,
  categoryId: string,
  input: UpdateCategoryInput,
): Promise<CategoryDto> {
  return toCategoryDto(await patchCategory(userId, householdId, categoryId, (serverSeq) => ({ ...input, serverSeq })))
}

/** Soft delete: transactions that already use the category keep their label. */
export async function deleteCategory(userId: string, householdId: string, categoryId: string): Promise<void> {
  await patchCategory(userId, householdId, categoryId, (serverSeq) => ({ deletedAt: new Date(), serverSeq }))
}
