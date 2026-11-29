import { householdParamsSchema } from "#shared/schemas/household";
import { listCategories } from "../../../../services/categories.service";

export default defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const { householdId } = await validatedParams(event, householdParamsSchema);
  return listCategories(user.id, householdId);
});
