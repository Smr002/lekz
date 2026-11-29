import type { H3Event } from 'h3'
import type { HouseholdOwner } from '../services/households.service'
import { getAuth } from './auth'
import { appError } from './errors'

export async function requireUser(event: H3Event): Promise<HouseholdOwner> {
  const session = await getAuth().api.getSession({ headers: event.headers })
  if (!session) throw appError('UNAUTHENTICATED')
  return { id: session.user.id, name: session.user.name }
}
