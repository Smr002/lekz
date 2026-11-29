export const RECURRENCE_FREQUENCIES = ['weekly', 'monthly', 'yearly'] as const
export type RecurrenceFrequency = (typeof RECURRENCE_FREQUENCIES)[number]

/** Upper bound for occurrences created in one run, so a very old rule cannot flood the database. */
export const RECURRING_MAX_CATCH_UP = 400
/** The IANA name is Tirane; Node and browsers reject the spelling Tirana. */
export const APP_TIME_ZONE = 'Europe/Tirane'
