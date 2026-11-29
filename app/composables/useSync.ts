import { SYNC_INTERVAL_MS } from '#shared/constants/sync'
import { syncHousehold } from '~/sync/sync-engine'

let inFlight: Promise<void> | null = null

export function useSync() {
  const { currentId } = storeToRefs(useHouseholdStore())
  const { load: reloadHouseholds } = useHouseholds()
  const state = useState('sync-state', () => ({ syncing: false, failed: false, rejected: 0 }))

  function syncNow(): Promise<void> {
    const householdId = currentId.value
    if (!householdId) return Promise.resolve()
    if (!inFlight) {
      state.value.syncing = true
      inFlight = syncHousehold(householdId)
        .then((outcome) => {
          state.value.failed = false
          state.value.rejected += outcome.rejected
        })
        .catch((error: unknown) => {
          // Removed from the household: refresh the list so it disappears. Anything else is
          // offline or server trouble: local data stays and the next trigger retries.
          if (apiErrorCode(error) === 'FORBIDDEN') void reloadHouseholds()
          else state.value.failed = true
        })
        .finally(() => {
          inFlight = null
          state.value.syncing = false
        })
    }
    return inFlight
  }

  /** Call after a local write; a sync already running is followed by one more so the write is pushed. */
  function requestSync(): Promise<void> {
    return inFlight ? inFlight.then(syncNow) : syncNow()
  }

  function dismissRejected(): void {
    state.value.rejected = 0
  }

  return { state, syncNow, requestSync, dismissRejected }
}

/** Starts background syncing; mount once, in the main layout. */
export function useSyncLifecycle(): void {
  const { currentId } = storeToRefs(useHouseholdStore())
  const { syncNow } = useSync()
  const { ensureLoaded } = useHouseholds()
  const { load: loadIncome } = useIncome()
  let timer: ReturnType<typeof setInterval> | undefined

  const syncWhenVisible = () => {
    if (document.visibilityState === 'visible') void syncNow()
  }

  watch(currentId, () => void syncNow())
  onMounted(async () => {
    await ensureLoaded()
    void loadIncome()
    window.addEventListener('online', syncWhenVisible)
    document.addEventListener('visibilitychange', syncWhenVisible)
    timer = setInterval(syncWhenVisible, SYNC_INTERVAL_MS)
  })
  onBeforeUnmount(() => {
    window.removeEventListener('online', syncWhenVisible)
    document.removeEventListener('visibilitychange', syncWhenVisible)
    clearInterval(timer)
  })
}
