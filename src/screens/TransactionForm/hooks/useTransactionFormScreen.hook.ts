import { useRef } from "react";
import { useNavigate, useParams } from "react-router";

import { useFindTransactionById } from "@/store/requests/transaction/useFindTransactionById.request";

type TransactionFormScreenParams = {
  [key: string]: string | undefined;
  id?: string;
};

export function useTransactionFormScreen() {
  const navigate = useNavigate();
  const screen = useRef<HTMLDivElement>(null);
  const { id } = useParams<TransactionFormScreenParams>();
  const { transaction, isLoading, isError, refetch } = useFindTransactionById({
    id
  });
  const isEditing = Boolean(id);
  const hasFailedToLoadTransaction = isError || !transaction;
  const transactionUnavailable =
    isEditing && !isLoading && hasFailedToLoadTransaction;

  function handleSuccess() {
    if (screen.current) void navigate("/transaction");
  }

  function retry() {
    void refetch();
  }

  return {
    id,
    screen,
    transaction,
    isEditing,
    isLoading,
    transactionUnavailable,
    retry,
    handleSuccess
  };
}
