import { can } from '#shared/authorization/can'
import { localIsoDate } from '#shared/dates/month'
import { parseEntry } from '#shared/parser/parse-entry'
import { normalizeWord } from '#shared/parser/normalize'
import { resolveWallet } from '#shared/parser/resolve-wallet'
import { newId } from '#shared/utils/id'
import type { LocalTransaction } from '~/db/lekz-db'
import { memoryRepository, settingRepository } from '~/db/repositories/reference.repository'
import { transactionRepository } from '~/db/repositories/transactions.repository'

const MIN_REMEMBERED_WORD_LENGTH = 3
const lastWalletKey = (householdId: string) => `lastWallet:${householdId}`

export type EntryProblem = 'amount' | 'wallet' | null

export function useQuickEntry() {
  const { user } = useAuth()
  const { current, currentId } = storeToRefs(useHouseholdStore())
  const { activeWallets, categories } = useReferenceData()
  const { requestSync } = useSync()

  const text = ref('')
  const isPrivate = ref(false)
  const categoryChoice = ref<string | null | undefined>(undefined)
  const walletChoice = ref<string | null>(null)
  const memory = ref(new Map<string, string>())
  const lastWalletId = ref<string | null>(null)

  watch(
    currentId,
    async (householdId) => {
      if (!householdId) return
      memory.value = await memoryRepository.load(householdId)
      lastWalletId.value = await settingRepository.get(lastWalletKey(householdId))
    },
    { immediate: true },
  )

  const parsed = computed(() =>
    parseEntry(text.value, { today: localIsoDate(new Date()), categories: categories.value, memory: memory.value }),
  )
  const categoryId = computed(() => (categoryChoice.value === undefined ? parsed.value.categoryId : categoryChoice.value))
  const category = computed(() => categories.value.find((candidate) => candidate.id === categoryId.value) ?? null)
  const type = computed(() => category.value?.kind ?? parsed.value.type)
  const wallet = computed(
    () =>
      activeWallets.value.find((candidate) => candidate.id === walletChoice.value) ??
      resolveWallet(activeWallets.value, parsed.value.currency, lastWalletId.value),
  )

  const canCreate = computed(() => current.value !== null && can(current.value.role, 'transaction:create'))
  const hasText = computed(() => text.value.trim() !== '')
  const problem = computed<EntryProblem>(() => {
    if (!hasText.value) return null
    if (parsed.value.amountMinor === null) return 'amount'
    return wallet.value ? null : 'wallet'
  })
  const canSave = computed(() => canCreate.value && hasText.value && problem.value === null)

  function reset(): void {
    text.value = ''
    isPrivate.value = false
    categoryChoice.value = undefined
    walletChoice.value = null
  }

  async function remember(householdId: string, note: string | null): Promise<void> {
    if (!categoryId.value || !note) return
    const words = [...new Set(note.split(/\s+/).map(normalizeWord))].filter((word) => word.length >= MIN_REMEMBERED_WORD_LENGTH)
    await memoryRepository.remember(words.map((word) => ({ householdId, word, categoryId: categoryId.value as string })))
    memory.value = await memoryRepository.load(householdId)
  }

  /** Saves locally first, so it works offline; the sync pushes it when a connection is available. */
  async function save(): Promise<boolean> {
    const householdId = currentId.value
    const target = wallet.value
    const amountMinor = parsed.value.amountMinor
    if (!canSave.value || !householdId || !target || !user.value || amountMinor === null) return false

    const row: LocalTransaction = {
      id: newId(),
      householdId,
      walletId: target.id,
      categoryId: categoryId.value,
      type: type.value,
      amountMinor,
      note: parsed.value.note,
      occurredOn: parsed.value.occurredOn,
      isPrivate: target.isShared && isPrivate.value,
      createdBy: user.value.id,
      serverSeq: 0,
      deleted: false,
      dirty: 1,
    }
    await transactionRepository.put(row)
    await remember(householdId, row.note)
    await settingRepository.set(lastWalletKey(householdId), target.id)
    lastWalletId.value = target.id
    reset()
    void requestSync()
    return true
  }

  return {
    text, isPrivate, categoryChoice, walletChoice, parsed, category, categoryId, type, wallet,
    activeWallets, categories, canCreate, canSave, problem, save,
  }
}
