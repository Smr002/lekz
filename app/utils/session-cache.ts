import { STORAGE_KEYS } from '#shared/constants/storage-keys'
import { sessionUserSchema, type SessionUser } from '#shared/schemas/session'

/** The last signed-in user, kept so the app still opens when the network is down. */
export function readCachedUser(): SessionUser | null {
  const raw = localStorage.getItem(STORAGE_KEYS.sessionUser)
  if (raw === null) return null
  try {
    const parsed = sessionUserSchema.safeParse(JSON.parse(raw))
    if (parsed.success) return parsed.data
  } catch {
    // Malformed JSON is treated like any other invalid cache entry below.
  }
  localStorage.removeItem(STORAGE_KEYS.sessionUser)
  return null
}

export function writeCachedUser(user: SessionUser | null): void {
  if (user) localStorage.setItem(STORAGE_KEYS.sessionUser, JSON.stringify(user))
  else localStorage.removeItem(STORAGE_KEYS.sessionUser)
}
