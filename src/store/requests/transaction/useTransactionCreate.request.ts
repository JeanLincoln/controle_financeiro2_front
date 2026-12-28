import { useRef, useState } from "react";
import { toast } from "sonner";

import { useAppDispatch } from "@/store";
import { useSessionRequest } from "@/store/hooks/useSession.hook";
import { DashboardService } from "@/store/services/dashboard/dashboard.service";
import { useCreateTransactionMutation } from "@/store/services/transaction/transaction.service";
import type {
  CreateTransactionDraft,
  CreateTransactionParams
} from "@/store/services/transaction/transactionService.types";

function requiresDuplicateConfirmation(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  if (!("status" in error) || error.status !== 409) return false;
  if (!("data" in error)) return false;

  const { data } = error;
  if (typeof data !== "object" || data === null) return false;
  return (
    "code" in data &&
    data.code === "TRANSACTION_DUPLICATE_CONFIRMATION_REQUIRED"
  );
}

export function useTransactionCreate({
  successCallback
}: {
  successCallback: () => void;
}) {
  const dispatch = useAppDispatch();
  const runSessionRequest = useSessionRequest();
  const [createTransaction, { isLoading }] = useCreateTransactionMutation();
  const [pendingConfirmation, setPendingConfirmation] =
    useState<CreateTransactionParams | null>(null);
  const attempt = useRef<{ body: string; key: string } | null>(null);
  const inFlight = useRef(false);

  async function submitCreation(request: CreateTransactionParams) {
    if (inFlight.current) return;
    inFlight.current = true;

    try {
      return await runSessionRequest(
        () => createTransaction(request),
        ([error]) => {
          if (requiresDuplicateConfirmation(error)) {
            setPendingConfirmation(request);
            return false;
          }
          const shouldNotifyCreationFailure =
            error && !request.confirmDuplicate;
          if (shouldNotifyCreationFailure) {
            toast.error("Não foi possível criar a transação. Tente novamente.");
          }
          if (error) return false;

          setPendingConfirmation(null);
          attempt.current = null;
          dispatch(DashboardService.util.invalidateTags(["Balance"]));
          toast.success(
            request.installments
              ? `${request.installments.count} parcelas criadas com sucesso`
              : "Transação criada com sucesso"
          );
          successCallback();
          return true;
        }
      );
    } finally {
      inFlight.current = false;
    }
  }

  function handleCreateTransaction(payload: CreateTransactionDraft) {
    if (inFlight.current) return;
    const body = JSON.stringify(payload);
    if (attempt.current?.body !== body) {
      attempt.current = { body, key: crypto.randomUUID() };
    }

    return submitCreation({ ...payload, idempotencyKey: attempt.current.key });
  }

  async function confirmDuplicate() {
    if (!pendingConfirmation) return;
    return submitCreation({ ...pendingConfirmation, confirmDuplicate: true });
  }

  return {
    handleCreateTransaction,
    isLoading,
    duplicateConfirmation: pendingConfirmation
      ? {
          confirm: confirmDuplicate,
          cancel: () => setPendingConfirmation(null)
        }
      : null
  };
}
