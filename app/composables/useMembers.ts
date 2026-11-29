import { can } from '#shared/authorization/can'
import type { HouseholdRole } from '#shared/constants/roles'
import { ROUTES } from '#shared/constants/routes'
import type { CreatedInvitationDto, InvitationDto, MemberDto } from '#shared/types/member'

export function useMembers() {
  const { current, load: reloadHouseholds } = useHouseholds()
  const members = ref<MemberDto[]>([])
  const invitations = ref<InvitationDto[]>([])
  const { pending, errorMessage, run } = useApiAction()

  const canManage = computed(() => current.value !== null && can(current.value.role, 'household:manage-members'))
  const base = () => `/api/households/${current.value?.id}`

  async function load(): Promise<void> {
    if (!current.value) return
    const loadedMembers = await run(() => $fetch<MemberDto[]>(`${base()}/members`))
    if (loadedMembers.ok) members.value = loadedMembers.value
    if (!canManage.value) return
    const loadedInvitations = await run(() => $fetch<InvitationDto[]>(`${base()}/invitations`))
    if (loadedInvitations.ok) invitations.value = loadedInvitations.value
  }

  async function changeRole(userId: string, role: HouseholdRole): Promise<void> {
    await run(() => $fetch(`${base()}/members/${userId}`, { method: 'PATCH', body: { role } }))
    await load()
  }

  /** Removing yourself means leaving: the household disappears from your list. */
  async function remove(member: MemberDto): Promise<void> {
    const result = await run(() => $fetch(`${base()}/members/${member.userId}`, { method: 'DELETE' }))
    if (!result.ok) return
    if (!member.isYou) return load()
    await reloadHouseholds()
    await navigateTo(ROUTES.home)
  }

  async function invite(role: HouseholdRole): Promise<CreatedInvitationDto | null> {
    const result = await run(() => $fetch<CreatedInvitationDto>(`${base()}/invitations`, { method: 'POST', body: { role } }))
    if (!result.ok) return null
    await load()
    return result.value
  }

  async function revoke(invitationId: string): Promise<void> {
    await run(() => $fetch(`${base()}/invitations/${invitationId}`, { method: 'DELETE' }))
    await load()
  }

  const linkFor = (token: string): string => `${window.location.origin}${ROUTES.join}?token=${encodeURIComponent(token)}`

  const householdId = computed(() => current.value?.id ?? null)

  return { householdId, members, invitations, canManage, pending, errorMessage, load, changeRole, remove, invite, revoke, linkFor }
}
