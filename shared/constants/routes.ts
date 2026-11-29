export const ROUTES = {
  home: '/',
  transactions: '/transactions',
  reports: '/reports',
  more: '/more',
  wallets: '/wallets',
  categories: '/categories',
  budgets: '/budgets',
  recurring: '/recurring',
  rates: '/rates',
  members: '/members',
  settings: '/settings',
  join: '/join',
  login: '/login',
  signup: '/signup',
} as const

export const PUBLIC_ROUTES: readonly string[] = [ROUTES.login, ROUTES.signup]
