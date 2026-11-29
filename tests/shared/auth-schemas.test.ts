import { describe, expect, it } from 'vitest'
import { PASSWORD_MIN_LENGTH } from '#shared/constants/limits'
import { signInSchema, signUpSchema } from '#shared/schemas/auth'

const validSignUp = { name: 'Ana', email: 'Ana@Example.com', password: 'x'.repeat(PASSWORD_MIN_LENGTH) }

describe('signUpSchema', () => {
  it('normalizes the email and trims the name', () => {
    const parsed = signUpSchema.parse({ ...validSignUp, name: '  Ana  ' })
    expect(parsed.email).toBe('ana@example.com')
    expect(parsed.name).toBe('Ana')
  })

  it('rejects a short password, an invalid email and an empty name', () => {
    expect(signUpSchema.safeParse({ ...validSignUp, password: 'short' }).success).toBe(false)
    expect(signUpSchema.safeParse({ ...validSignUp, email: 'nope' }).success).toBe(false)
    expect(signUpSchema.safeParse({ ...validSignUp, name: '   ' }).success).toBe(false)
  })
})

describe('signInSchema', () => {
  it('requires a password but does not enforce the minimum length', () => {
    expect(signInSchema.safeParse({ email: 'ana@example.com', password: 'a' }).success).toBe(true)
    expect(signInSchema.safeParse({ email: 'ana@example.com', password: '' }).success).toBe(false)
  })
})
