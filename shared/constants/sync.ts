export const SYNC_PAGE_SIZE = 500
export const SYNC_PUSH_MAX_CHANGES = 200
export const SYNC_INTERVAL_MS = 60_000

export const SYNC_REJECTION_REASONS = [
  'ID_CONFLICT',
  'DELETED',
  'FORBIDDEN',
  'NOT_FOUND',
  'WALLET_UNAVAILABLE',
  'WALLET_IMMUTABLE',
  'CATEGORY_MISMATCH',
  'PRIVACY_LOCKED',
] as const
export type SyncRejectionReason = (typeof SYNC_REJECTION_REASONS)[number]
