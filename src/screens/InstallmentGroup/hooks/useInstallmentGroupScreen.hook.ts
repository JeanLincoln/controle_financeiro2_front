import { useState } from "react";
import { useLocation, useNavigate } from "react-router";

import { useFindInstallmentGroup } from "@/store/requests/transaction/useFindInstallmentGroup.request";

export function useInstallmentGroupScreen(groupId: number) {
  const { state } = useLocation();
  const navigate = useNavigate();
  const source: unknown = state?.installmentGroupSource;
  const cameFromEdit = source === "transaction-edit";
  const hasInternalSource = cameFromEdit || source === "transaction-list";
  const [page, setPage] = useState(1);
  const {
    currentData: result,
    isFetching,
    isError,
    refetch
  } = useFindInstallmentGroup(groupId, page);
  const validGroupId = Number.isInteger(groupId) && groupId >= 1;

  function retry() {
    if (validGroupId) void refetch();
  }

  function goBack() {
    void navigate(-1);
  }

  return {
    page,
    result,
    isFetching,
    isUnavailable: isError || !validGroupId,
    canRetry: validGroupId,
    hasPrevious: !!result?.pagination.hasPrevious && !isFetching,
    hasNext: !!result?.pagination.hasNext && !isFetching,
    previousPage: () => setPage((currentPage) => currentPage - 1),
    nextPage: () => setPage((currentPage) => currentPage + 1),
    retry,
    cameFromEdit,
    hasInternalSource,
    goBack
  };
}
