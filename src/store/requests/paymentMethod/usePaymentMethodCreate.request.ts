import { toast } from "sonner";

import { useSessionRequest } from "@/store/hooks/useSession.hook";
import { useCreatePaymentMethodMutation } from "@/store/services/paymentMethod/paymentMethod.service";
import type { PaymentMethodWriteFields } from "@/store/services/paymentMethod/paymentMethodService.types";

export function usePaymentMethodCreate() {
  const runSessionRequest = useSessionRequest();
  const [create, { isLoading }] = useCreatePaymentMethodMutation();

  function handleCreatePaymentMethod(data: PaymentMethodWriteFields) {
    return runSessionRequest(
      () => create(data),
      ([error, created]) => {
        if (error) return { error: error as unknown };

        toast.success("Método de pagamento criado.");
        return { created };
      }
    );
  }

  return { handleCreatePaymentMethod, isLoading };
}
