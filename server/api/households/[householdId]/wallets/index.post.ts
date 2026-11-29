import { householdParamsSchema } from "#shared/schemas/household";
import { createWalletSchema } from "#shared/schemas/wallet";
import { createWallet } from "../../../../services/wallets.service";

export default defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const { householdId } = await validatedParams(event, householdParamsSchema);
  const input = await validatedBody(event, createWalletSchema);
  setResponseStatus(event, 201);
  return createWallet(user.id, householdId, input);
});
