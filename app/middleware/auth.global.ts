import { PUBLIC_ROUTES, ROUTES } from '#shared/constants/routes'

export default defineNuxtRouteMiddleware(async (to) => {
  const { user, isRestored, restoreSession } = useAuth()
  if (!isRestored.value) await restoreSession()

  const isPublic = PUBLIC_ROUTES.includes(to.path)
  if (!user.value && !isPublic) return navigateTo(ROUTES.login)
  if (user.value && isPublic) return navigateTo(ROUTES.home)
})
