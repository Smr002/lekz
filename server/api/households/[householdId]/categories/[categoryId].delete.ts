import { categoryParamsSchema } from "#shared/schemas/category";
import { deleteCategory } from "../../../../services/categories.service";

export default defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const { householdId, categoryId } = await validatedParams(
    event,
    categoryParamsSchema,
  );
  await deleteCategory(user.id, householdId, categoryId);
  setResponseStatus(event, 204);
  return null;
});
