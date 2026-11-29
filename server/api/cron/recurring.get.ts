import { generateDue } from '../../services/recurring.service'

export default defineEventHandler(async (event) => {
  requireCronSecret(event)
  return { generated: await generateDue(null) }
})
