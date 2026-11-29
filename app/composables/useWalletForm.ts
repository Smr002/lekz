import type { Currency } from '#shared/constants/currencies'
import { parseAmountToMinor } from '#shared/money/parse-amount'
import { createWalletSchema } from '#shared/schemas/wallet'

export type WalletFormField = 'name' | 'openingBalance'

export interface WalletFormValues {
  name: string
  currency: Currency
  openingBalance: string
  isShared: boolean
}

export function useWalletForm() {
  const { t } = useI18n()
  const { create, pending, errorMessage } = useWallets()
  const fieldErrors = ref<Partial<Record<WalletFormField, string>>>({})

  /** Returns true when the wallet was created. */
  async function submit(values: WalletFormValues): Promise<boolean> {
    fieldErrors.value = {}
    const typedBalance = values.openingBalance.trim()
    const openingBalanceMinor = typedBalance === '' ? 0 : parseAmountToMinor(typedBalance)
    if (openingBalanceMinor === null) fieldErrors.value.openingBalance = t('validation.amount')

    const parsed = createWalletSchema.safeParse({
      name: values.name,
      currency: values.currency,
      isShared: values.isShared,
      openingBalanceMinor: openingBalanceMinor ?? 0,
    })
    if (!parsed.success && invalidFields(parsed.error).has('name')) fieldErrors.value.name = t('validation.walletName')
    if (!parsed.success || openingBalanceMinor === null) return false

    return create(parsed.data)
  }

  return { fieldErrors, pending, errorMessage, submit }
}
