import { toast } from "sonner";

import { useAppDispatch } from "@/store";
import { useSessionRequest } from "@/store/hooks/useSession.hook";
import { useArchivePaymentMethodMutation } from "@/store/services/paymentMethod/paymentMethod.service";
import { TransactionService } from "@/store/services/transaction/transaction.service";

export function useArchivePaymentMethod() {
  const dispatch = useAppDispatch();
  const runSessionRequest = useSessionRequest();
  const [archive, { isLoading }] = useArchivePaymentMethodMutation();

  function handleArchivePaymentMethod(id: number) {
    return runSessionRequest(
      () => archive(id),
      ([error]) => {
        if (error) return false;

        dispatch(TransactionService.util.invalidateTags(["Transaction"]));
        toast.success("Método de pagamento arquivado.");
        return true;
      }
    );
  }

  return { handleArchivePaymentMethod, isLoading };
}
