import { createCategorySchema } from "#shared/schemas/category";
import { householdParamsSchema } from "#shared/schemas/household";
import { createCategory } from "../../../../services/categories.service";

export default defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const { householdId } = await validatedParams(event, householdParamsSchema);
  const input = await validatedBody(event, createCategorySchema);
  setResponseStatus(event, 201);
  return createCategory(user.id, householdId, input);
});
