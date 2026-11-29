import { purgeTombstones } from '../../services/maintenance.service'

export default defineEventHandler(async (event) => {
  requireCronSecret(event)
  return { purged: await purgeTombstones() }
})
