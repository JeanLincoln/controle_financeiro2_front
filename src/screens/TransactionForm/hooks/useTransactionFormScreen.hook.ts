import { useMemo, useRef } from "react";
import { useNavigate, useParams } from "react-router";

import { useFindInstallmentGroup } from "@/store/requests/transaction/useFindInstallmentGroup.request";
import { useFindTransactionById } from "@/store/requests/transaction/useFindTransactionById.request";

export function useTransactionFormScreen() {
  const navigate = useNavigate();
  const screen = useRef<HTMLDivElement>(null);
  const { id, groupId } = useParams();
  const individual = useFindTransactionById({ id });
  const numericGroupId = Number(groupId);
  const installmentGroup = useFindInstallmentGroup(numericGroupId, 1, 1);
  const group = installmentGroup.currentData;
  const firstInstallment = group?.data[0];
  const transaction = useMemo(() => {
    if (!groupId) return individual.transaction;
    if (!group || !firstInstallment) return;
    return {
      ...firstInstallment,
      amount: group.currentTotalAmount,
      installmentGroupId: group.group.id,
      installmentGroup: group.group
    };
  }, [groupId, group, firstInstallment, individual.transaction]);
  const isEditing = Boolean(id || groupId);
  const isLoading = groupId
    ? (installmentGroup.isLoading || installmentGroup.isFetching) && !group
    : individual.isLoading;
  const transactionUnavailable = isEditing && !isLoading && !transaction;
  const redirectedGroupId = !groupId
    ? individual.transaction?.installmentGroupId
    : undefined;

  const returnTo = groupId
    ? `/transaction/installments/${groupId}`
    : "/transaction";
  const canRetry =
    !groupId || (Number.isInteger(numericGroupId) && numericGroupId >= 1);

  function handleSuccess() {
    if (!screen.current) return;
    void navigate(returnTo);
  }

  function retry() {
    if (!canRetry) return;
    const refetch = groupId ? installmentGroup.refetch : individual.refetch;
    void refetch();
  }

  return {
    id,
    groupId,
    redirectedGroupId,
    remainingCount: group?.remainingCount,
    screen,
    transaction,
    isEditing,
    isLoading,
    transactionUnavailable,
    canRetry,
    returnTo,
    retry,
    handleSuccess
  };
}
