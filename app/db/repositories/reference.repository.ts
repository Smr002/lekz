import { currentDb, type LocalBudget, type LocalCategory, type LocalHousehold, type LocalRate, type LocalWallet, type MemoryEntry } from '../lekz-db'

export const walletRepository = {
  listByHousehold(householdId: string): Promise<LocalWallet[]> {
    return currentDb().wallets.where('householdId').equals(householdId).toArray()
  },
  putMany(rows: LocalWallet[]): Promise<string> {
    return currentDb().wallets.bulkPut(rows)
  },
  async clear(householdId: string): Promise<void> {
    await currentDb().wallets.where('householdId').equals(householdId).delete()
  },
}

export const categoryRepository = {
  listByHousehold(householdId: string): Promise<LocalCategory[]> {
    return currentDb().categories.where('householdId').equals(householdId).toArray()
  },
  putMany(rows: LocalCategory[]): Promise<string> {
    return currentDb().categories.bulkPut(rows)
  },
  async clear(householdId: string): Promise<void> {
    await currentDb().categories.where('householdId').equals(householdId).delete()
  },
}

export const budgetRepository = {
  listByHousehold(householdId: string): Promise<LocalBudget[]> {
    return currentDb().budgets.where('householdId').equals(householdId).toArray()
  },
  putMany(rows: LocalBudget[]): Promise<string> {
    return currentDb().budgets.bulkPut(rows)
  },
  async clear(householdId: string): Promise<void> {
    await currentDb().budgets.where('householdId').equals(householdId).delete()
  },
}

export const rateRepository = {
  listByHousehold(householdId: string): Promise<LocalRate[]> {
    return currentDb().rates.where('householdId').equals(householdId).toArray()
  },
  putMany(rows: LocalRate[]): Promise<string> {
    return currentDb().rates.bulkPut(rows)
  },
  async clear(householdId: string): Promise<void> {
    await currentDb().rates.where('householdId').equals(householdId).delete()
  },
}

export const householdRepository = {
  list(): Promise<LocalHousehold[]> {
    return currentDb().households.toArray()
  },
  async replaceAll(rows: LocalHousehold[]): Promise<void> {
    const db = currentDb()
    await db.transaction('rw', db.households, async () => {
      await db.households.clear()
      await db.households.bulkPut(rows)
    })
  },
}

export const cursorRepository = {
  async get(householdId: string): Promise<number> {
    return (await currentDb().cursors.get(householdId))?.cursor ?? 0
  },
  async set(householdId: string, cursor: number): Promise<void> {
    await currentDb().cursors.put({ householdId, cursor })
  },
}

export const memoryRepository = {
  async load(householdId: string): Promise<Map<string, string>> {
    const entries = await currentDb().memory.where('householdId').equals(householdId).toArray()
    return new Map(entries.map((entry) => [entry.word, entry.categoryId]))
  },
  async remember(entries: MemoryEntry[]): Promise<void> {
    await currentDb().memory.bulkPut(entries)
  },
}

export const settingRepository = {
  async get(key: string): Promise<string | null> {
    return (await currentDb().settings.get(key))?.value ?? null
  },
  async set(key: string, value: string): Promise<void> {
    await currentDb().settings.put({ key, value })
  },
}
