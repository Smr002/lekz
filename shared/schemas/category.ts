import { z } from 'zod'
import { CATEGORY_KINDS } from '../constants/categories'
import { NAME_MAX_LENGTH } from '../constants/limits'
import { householdParamsSchema } from './household'

const nameSchema = z.string().trim().min(1).max(NAME_MAX_LENGTH)

export const categoryParamsSchema = householdParamsSchema.extend({ categoryId: z.uuid() })

export const createCategorySchema = z.object({
  name: nameSchema,
  kind: z.enum(CATEGORY_KINDS),
})

/** The kind is fixed at creation. */
export const updateCategorySchema = z.object({ name: nameSchema })

export type CreateCategoryInput = z.infer<typeof createCategorySchema>
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>
