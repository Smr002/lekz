import { currentDb, type LocalTransaction } from '../lekz-db'

export const transactionRepository = {
  async listByRange(householdId: string, from: string, to: string): Promise<LocalTransaction[]> {
    const rows = await currentDb()
      .transactions.where('[householdId+occurredOn]')
      .between([householdId, from], [householdId, to], true, true)
      .toArray()
    return rows.filter((row) => !row.deleted).sort((a, b) => b.occurredOn.localeCompare(a.occurredOn) || b.id.localeCompare(a.id))
  },

  get(id: string): Promise<LocalTransaction | undefined> {
    return currentDb().transactions.get(id)
  },

  put(row: LocalTransaction): Promise<string> {
    return currentDb().transactions.put(row)
  },

  putMany(rows: LocalTransaction[]): Promise<string> {
    return currentDb().transactions.bulkPut(rows)
  },

  async remove(id: string): Promise<void> {
    await currentDb().transactions.delete(id)
  },

  listDirty(householdId: string): Promise<LocalTransaction[]> {
    return currentDb().transactions.where('[householdId+dirty]').equals([householdId, 1]).toArray()
  },

  /** Drops every row that has no unsynced change; used before a full resync. */
  async clearSynced(householdId: string): Promise<void> {
    await currentDb().transactions.where('[householdId+dirty]').equals([householdId, 0]).delete()
  },
}
