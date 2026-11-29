import type { ZodError } from 'zod'

/** The first invalid input name for each field, ready to map to translated messages. */
export function invalidFields<Field extends string>(error: ZodError): Set<Field> {
  return new Set(error.issues.map((issue) => String(issue.path[0]) as Field))
}
