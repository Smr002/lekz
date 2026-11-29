export const ROUTES = {
  home: '/',
  wallets: '/wallets',
  categories: '/categories',
  login: '/login',
  signup: '/signup',
} as const

export const PUBLIC_ROUTES: readonly string[] = [ROUTES.login, ROUTES.signup]
