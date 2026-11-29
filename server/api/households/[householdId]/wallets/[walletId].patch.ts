import { updateWalletSchema, walletParamsSchema } from "#shared/schemas/wallet";
import { updateWallet } from "../../../../services/wallets.service";

export default defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const { householdId, walletId } = await validatedParams(
    event,
    walletParamsSchema,
  );
  const input = await validatedBody(event, updateWalletSchema);
  return updateWallet(user.id, householdId, walletId, input);
});
