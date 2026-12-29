import { toast } from "sonner";

import { useAppDispatch } from "@/store";
import { useSessionRequest } from "@/store/hooks/useSession.hook";
import { useUpdatePaymentMethodMutation } from "@/store/services/paymentMethod/paymentMethod.service";
import type { UpdatePaymentMethodParams } from "@/store/services/paymentMethod/paymentMethodService.types";
import { TransactionService } from "@/store/services/transaction/transaction.service";

export function usePaymentMethodUpdate() {
  const dispatch = useAppDispatch();
  const runSessionRequest = useSessionRequest();
  const [update, { isLoading }] = useUpdatePaymentMethodMutation();

  function handleUpdatePaymentMethod(data: UpdatePaymentMethodParams) {
    return runSessionRequest(
      () => update(data),
      ([error]) => {
        if (error) return { error: error as unknown };

        dispatch(TransactionService.util.invalidateTags(["Transaction"]));
        toast.success("Método de pagamento atualizado.");
        return { created: undefined };
      }
    );
  }

  return { handleUpdatePaymentMethod, isLoading };
}
