import { liveQuery } from 'dexie'

/** A ref that stays in sync with a Dexie query and re-subscribes whenever `params` changes. */
export function useLiveQuery<Params, Result>(
  params: () => Params,
  query: (params: Params) => Promise<Result>,
  initial: Result,
) {
  const data = ref(initial) as Ref<Result>
  const error = ref<Error | null>(null)
  let subscription: { unsubscribe: () => void } | undefined

  const stopWatching = watch(
    params,
    (value) => {
      subscription?.unsubscribe()
      subscription = liveQuery(() => query(value)).subscribe({
        next: (result) => {
          data.value = result
          error.value = null
        },
        error: (cause: Error) => {
          error.value = cause
        },
      })
    },
    { immediate: true },
  )

  onScopeDispose(() => {
    stopWatching()
    subscription?.unsubscribe()
  })

  return { data, error }
}
