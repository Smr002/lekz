import { householdParamsSchema } from "#shared/schemas/household";
import { listWallets } from "../../../../services/wallets.service";

export default defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const { householdId } = await validatedParams(event, householdParamsSchema);
  return listWallets(user.id, householdId);
});
