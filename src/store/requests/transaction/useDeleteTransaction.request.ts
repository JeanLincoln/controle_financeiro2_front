import { toast } from "sonner";

import { InstallmentScope } from "@/entities/transaction.entity";
import { useAppDispatch } from "@/store";
import { useSessionRequest } from "@/store/hooks/useSession.hook";
import { DashboardService } from "@/store/services/dashboard/dashboard.service";
import { useDeleteTransactionMutation } from "@/store/services/transaction/transaction.service";

export function useDeleteTransaction() {
  const dispatch = useAppDispatch();
  const runSessionRequest = useSessionRequest();
  const [deleteTransaction, { isLoading }] = useDeleteTransactionMutation();

  async function handleDeleteTransaction(
    transactionId?: number,
    scope: InstallmentScope = InstallmentScope.SINGLE
  ) {
    if (!transactionId) return;

    return runSessionRequest(
      () => deleteTransaction({ id: transactionId, scope }),
      ([error]) => {
        if (error) {
          toast.error("Houve um erro ao excluir a transação");
          return false;
        }

        dispatch(DashboardService.util.invalidateTags(["Balance"]));
        toast.success("Transação excluída com sucesso");
        return true;
      }
    );
  }

  return {
    handleDeleteTransaction,
    isLoading
  };
}
