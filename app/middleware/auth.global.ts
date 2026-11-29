import { PUBLIC_ROUTES, ROUTES } from '#shared/constants/routes'

export default defineNuxtRouteMiddleware(async (to) => {
  const { user, isRestored, restoreSession } = useAuth()
  if (!isRestored.value) await restoreSession()

  const isPublic = PUBLIC_ROUTES.includes(to.path)
  if (!user.value && !isPublic) {
    // Remember where the user was heading, e.g. an invitation link, and return there after signing in.
    const query = to.fullPath === ROUTES.home ? {} : { redirect: to.fullPath }
    return navigateTo({ path: ROUTES.login, query })
  }
  if (user.value && isPublic) return navigateTo(ROUTES.home)
})
