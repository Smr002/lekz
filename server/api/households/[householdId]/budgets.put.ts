import { budgetParamsSchema, setBudgetSchema } from '#shared/schemas/budget'
import { setBudget } from '../../../services/budgets.service'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { householdId } = await validatedParams(event, budgetParamsSchema)
  const input = await validatedBody(event, setBudgetSchema)
  return setBudget(user.id, householdId, input)
})
