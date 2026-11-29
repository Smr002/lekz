import { can } from '#shared/authorization/can'
import type { CategoryKind } from '#shared/constants/categories'
import { parseAmountToMinor } from '#shared/money/parse-amount'
import { transactionChangeSchema } from '#shared/schemas/transaction'
import type { LocalTransaction } from '~/db/lekz-db'
import { transactionRepository } from '~/db/repositories/transactions.repository'

export interface EditorValues {
  amount: string
  type: CategoryKind
  categoryId: string | null
  note: string
  occurredOn: string
  isPrivate: boolean
}

export type EditorField = 'amount' | 'note' | 'occurredOn'

export function useTransactionEditor() {
  const { t } = useI18n()
  const { user } = useAuth()
  const { current } = useHouseholds()
  const { requestSync } = useSync()
  const selected = ref<LocalTransaction | null>(null)
  const fieldErrors = ref<Partial<Record<EditorField, string>>>({})

  const canEdit = computed(() => {
    const row = selected.value
    if (!row || !current.value || !user.value) return false
    return can(current.value.role, 'transaction:update', { isCreator: row.createdBy === user.value.id, isPrivate: row.isPrivate })
  })

  function open(row: LocalTransaction): void {
    fieldErrors.value = {}
    selected.value = row
  }

  function close(): void {
    selected.value = null
  }

  async function save(values: EditorValues): Promise<boolean> {
    const row = selected.value
    if (!row || !canEdit.value) return false
    fieldErrors.value = {}
    const amountMinor = parseAmountToMinor(values.amount)
    if (amountMinor === null || amountMinor <= 0) {
      fieldErrors.value.amount = t('validation.amount')
      return false
    }
    const parsed = transactionChangeSchema.safeParse({
      id: row.id,
      walletId: row.walletId,
      categoryId: values.categoryId,
      type: values.type,
      amountMinor,
      note: values.note.trim() === '' ? null : values.note,
      occurredOn: values.occurredOn,
      isPrivate: row.isPrivate || values.isPrivate,
      deleted: false,
    })
    if (!parsed.success) {
      for (const field of invalidFields<EditorField>(parsed.error)) fieldErrors.value[field] = t('validation.invalidField')
      return false
    }
    const { deleted: _deleted, ...fields } = parsed.data
    await transactionRepository.put({ ...row, ...fields, dirty: 1 })
    close()
    void requestSync()
    return true
  }

  /** A row the server never saw is simply dropped; otherwise a tombstone is queued. */
  async function remove(): Promise<void> {
    const row = selected.value
    if (!row || !canEdit.value) return
    if (row.serverSeq === 0) await transactionRepository.remove(row.id)
    else await transactionRepository.put({ ...row, deleted: true, dirty: 1 })
    close()
    void requestSync()
  }

  return { selected, fieldErrors, canEdit, open, close, save, remove }
}
