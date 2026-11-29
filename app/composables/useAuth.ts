import { ROUTES } from '#shared/constants/routes'
import { closeAndDeleteDb, openDb } from '~/db/lekz-db'
import type { SignInInput, SignUpInput } from '#shared/schemas/auth'
import type { SessionUser } from '#shared/schemas/session'

const SERVER_ERROR_MIN_STATUS = 500
const NO_RESPONSE_STATUS = 0

export type AuthResult = { ok: true } | { ok: false; message: string }

interface AuthClientError {
  status: number
  code?: string
}

function isUnreachable(error: AuthClientError): boolean {
  return error.status === NO_RESPONSE_STATUS || error.status >= SERVER_ERROR_MIN_STATUS
}

export function useAuth() {
  // useAuth also runs inside the route middleware, where useI18n() is not allowed, so use the app instance.
  const { $i18n } = useNuxtApp()
  const user = useState<SessionUser | null>('auth-user', () => null)
  const isRestored = useState('auth-restored', () => false)

  function setUser(next: SessionUser | null): void {
    user.value = next
    writeCachedUser(next)
    if (next) openDb(next.id)
  }

  function messageFor(error: AuthClientError): string {
    const key = `auth.errors.${error.code}`
    if (error.code && $i18n.te(key)) return $i18n.t(key)
    return $i18n.t(isUnreachable(error) ? 'errors.NETWORK' : 'errors.INTERNAL')
  }

  function restoreFromCache(): void {
    const cached = readCachedUser()
    user.value = cached
    if (cached) openDb(cached.id)
  }

  /** A failed check caused by the network must not sign the user out. */
  async function restoreSession(): Promise<void> {
    try {
      const { data, error } = await authClient.getSession()
      if (error && isUnreachable(error)) restoreFromCache()
      else setUser(data ? { id: data.user.id, name: data.user.name, email: data.user.email } : null)
    } catch {
      restoreFromCache()
    }
    isRestored.value = true
  }

  async function signIn(input: SignInInput): Promise<AuthResult> {
    const { data, error } = await authClient.signIn.email(input)
    if (error || !data) return { ok: false, message: messageFor(error ?? { status: SERVER_ERROR_MIN_STATUS }) }
    setUser({ id: data.user.id, name: data.user.name, email: data.user.email })
    return { ok: true }
  }

  async function signUp(input: SignUpInput): Promise<AuthResult> {
    const { data, error } = await authClient.signUp.email(input)
    if (error || !data) return { ok: false, message: messageFor(error ?? { status: SERVER_ERROR_MIN_STATUS }) }
    setUser({ id: data.user.id, name: data.user.name, email: data.user.email })
    return { ok: true }
  }

  async function signOut(): Promise<void> {
    try {
      await authClient.signOut()
    } finally {
      // Sign out locally even when the server cannot be reached.
      setUser(null)
      resetUserStores()
      // Leave the screens that read the database before deleting it.
      await navigateTo(ROUTES.login)
      await closeAndDeleteDb()
    }
  }

  return { user, isRestored, restoreSession, signIn, signUp, signOut }
}
