import { useState } from "react";

import { InstallmentScope } from "@/entities/transaction.entity";
import { useSessionQueryArgs } from "@/store/hooks/useSession.hook";
import { useDeleteTransaction } from "@/store/requests/transaction/useDeleteTransaction.request";
import { useInstallmentSelection } from "@/store/requests/transaction/useInstallmentSelection.request";
import { useFindTransactionByIdQuery } from "@/store/services/transaction/transaction.service";
import { formatInstallmentAmount } from "@/utils/installments.utils";

export interface UseTransactionDeleteDialogOptions {
  transactionId: number | null;
  onClose: () => void;
}

export function useTransactionDeleteDialog({
  transactionId,
  onClose
}: UseTransactionDeleteDialogOptions) {
  const [scope, setScope] = useState<InstallmentScope>(InstallmentScope.SINGLE);
  const { handleDeleteTransaction, isLoading: isDeleting } =
    useDeleteTransaction();
  const detail = useFindTransactionByIdQuery(
    useSessionQueryArgs({ id: transactionId ?? 0 }),
    { skip: !transactionId }
  );
  const transaction = detail.currentData;
  const selection = useInstallmentSelection(transaction, scope);
  const isGroup = Boolean(transaction?.installmentGroupId);
  const isChecking = detail.isFetching || (isGroup && selection.isLoading);
  const hasError = detail.isError || (isGroup && selection.isError);
  const previewAvailable = !isChecking && !hasError;

  function retry() {
    void detail.refetch();
    if (isGroup) selection.refetch();
  }

  async function confirmDeletion() {
    if (await handleDeleteTransaction(transactionId ?? undefined, scope)) {
      onClose();
    }
  }

  const hasAffectedTransactions =
    Boolean(transaction) && (!isGroup || selection.selected.length > 0);
  const canDelete = !isDeleting && previewAvailable && hasAffectedTransactions;
  const affectedSummary = transaction
    ? `${isGroup ? selection.selected.length : 1} lançamento(s), total de ${formatInstallmentAmount(isGroup ? selection.totalAmount : transaction.amount)}.`
    : null;

  return {
    scope,
    setScope,
    isGroup,
    isDeleting,
    isChecking,
    showPreviewError: !isChecking && hasError,
    previewAvailable,
    canDelete,
    affectedSummary,
    retry,
    confirmDeletion
  };
}
