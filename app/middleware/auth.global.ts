import { AUTH_ROUTES, ROUTES } from '#shared/constants/routes'

export default defineNuxtRouteMiddleware(async (to) => {
  if (to.path === ROUTES.landing) return

  const { user, isRestored, restoreSession } = useAuth()
  if (!isRestored.value) await restoreSession()

  const isAuthPage = AUTH_ROUTES.includes(to.path)
  if (!user.value && !isAuthPage) {
    // Remember where the user was heading, e.g. an invitation link, and return there after signing in.
    const query = to.fullPath === ROUTES.home ? {} : { redirect: to.fullPath }
    return navigateTo({ path: ROUTES.login, query })
  }
  if (user.value && isAuthPage) return navigateTo(ROUTES.home)
})
