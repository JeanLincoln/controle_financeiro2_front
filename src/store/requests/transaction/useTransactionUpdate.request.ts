import { toast } from "sonner";

import { useAppDispatch } from "@/store";
import { DashboardService } from "@/store/services/dashboard/dashboard.service";
import { useUpdateTransactionMutation } from "@/store/services/transaction/transaction.service";
import type { UpdateTransactionParams } from "@/store/services/transaction/transactionService.types";
import { handleRequest } from "@/utils/handleRequest.utils";

type UseTransactionUpdateProps = {
  successCallback: () => void;
  errorCallback?: () => void;
};

export function useTransactionUpdate({
  successCallback,
  errorCallback
}: UseTransactionUpdateProps) {
  const dispatch = useAppDispatch();
  const [updateTransaction, { isLoading }] = useUpdateTransactionMutation();

  async function handleUpdateTransaction(transaction: UpdateTransactionParams) {
    const [error] = await handleRequest(
      updateTransaction(transaction).unwrap()
    );

    if (error) {
      toast.error("Houve um erro ao atualizar a transação");
      errorCallback?.();
      return false;
    }

    toast.success("Transação atualizada com sucesso");
    dispatch(DashboardService.util.invalidateTags(["Balance"]));
    successCallback();
    return true;
  }

  return { handleUpdateTransaction, isLoading };
}
