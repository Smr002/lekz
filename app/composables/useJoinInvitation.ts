import { ROUTES } from '#shared/constants/routes'
import type { HouseholdSummary } from '#shared/types/household'
import type { InvitationPreviewDto } from '#shared/types/member'

export function useJoinInvitation(token: string) {
  const { t } = useI18n()
  const store = useHouseholdStore()
  const { load } = useHouseholds()
  const preview = ref<InvitationPreviewDto | null>(null)
  const isInvalid = ref(false)
  const { pending, errorMessage, run } = useApiAction()

  async function loadPreview(): Promise<void> {
    const result = await run(() => $fetch<InvitationPreviewDto>('/api/invitations/preview', { query: { token } }))
    if (result.ok) preview.value = result.value
    else isInvalid.value = true
  }

  async function accept(): Promise<void> {
    const result = await run(() => $fetch<HouseholdSummary>('/api/invitations/accept', { method: 'POST', body: { token } }))
    if (!result.ok) return
    await load()
    store.select(result.value.id)
    await navigateTo(ROUTES.home)
  }

  const invalidMessage = computed(() => (isInvalid.value ? t('join.invalid') : null))

  return { preview, invalidMessage, pending, errorMessage, loadPreview, accept }
}
