import type { H3Event } from 'h3'
import type { z } from 'zod'
import { appError } from './errors'

export async function validatedParams<Schema extends z.ZodType>(
  event: H3Event,
  schema: Schema,
): Promise<z.infer<Schema>> {
  const result = schema.safeParse(getRouterParams(event))
  if (!result.success) throw appError('VALIDATION_FAILED', result.error.message)
  return result.data
}

export async function validatedBody<Schema extends z.ZodType>(
  event: H3Event,
  schema: Schema,
): Promise<z.infer<Schema>> {
  const result = schema.safeParse(await readBody(event))
  if (!result.success) throw appError('VALIDATION_FAILED', result.error.message)
  return result.data
}

export async function validatedQuery<Schema extends z.ZodType>(
  event: H3Event,
  schema: Schema,
): Promise<z.infer<Schema>> {
  const result = schema.safeParse(getQuery(event))
  if (!result.success) throw appError('VALIDATION_FAILED', result.error.message)
  return result.data
}
