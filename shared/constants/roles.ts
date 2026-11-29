export const HOUSEHOLD_ROLES = ['admin', 'member', 'viewer'] as const
export type HouseholdRole = (typeof HOUSEHOLD_ROLES)[number]
