import {
  categoryParamsSchema,
  updateCategorySchema,
} from "#shared/schemas/category";
import { renameCategory } from "../../../../services/categories.service";

export default defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const { householdId, categoryId } = await validatedParams(
    event,
    categoryParamsSchema,
  );
  const input = await validatedBody(event, updateCategorySchema);
  return renameCategory(user.id, householdId, categoryId, input);
});
