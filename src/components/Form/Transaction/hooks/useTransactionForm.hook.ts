import { useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import type { Transaction } from "@/entities/transaction.entity";
import { useTransactionCreate } from "@/store/requests/transaction/useTransactionCreate.request";
import { useTransactionUpdate } from "@/store/requests/transaction/useTransactionUpdate.request";
import type {
  CreateTransactionDraft,
  TransactionWriteFields,
  UpdateTransactionParams
} from "@/store/services/transaction/transactionService.types";
import { calendarDateString } from "@/utils/installments.utils";

import {
  CreateTransactionFormSchema,
  transactionFormDefaultValues,
  TransactionFormSchema,
  UNCHANGED_PAYMENT_METHOD,
  type TransactionFormSchemaType
} from "../TransactionForm.schema";
import { useTransactionSteps } from "./useTransactionSteps.hook";

export type TransactionFormValues = TransactionFormSchemaType;
interface UseTransactionFormProps {
  transaction?: Transaction;
  onSuccess: () => void;
}
function transactionFields(
  data: TransactionFormValues,
  transactionDate: string
): TransactionWriteFields {
  const {
    name,
    description,
    type,
    amount,
    originId,
    categoriesIds,
    subCategoriesIds
  } = data;
  return {
    name,
    description,
    type,
    amount,
    originId,
    categoriesIds,
    subCategoriesIds,
    transactionDate
  };
}

function creationPayload(data: TransactionFormValues): CreateTransactionDraft {
  const date = data.isInstallment
    ? calendarDateString(data.transactionDate)
    : data.transactionDate.toISOString();
  const fields = transactionFields(data, date);

  return {
    ...fields,
    paymentMethodId: data.paymentMethodId,
    categoriesIds: [...fields.categoriesIds].sort((a, b) => a - b),
    subCategoriesIds: [...fields.subCategoriesIds].sort((a, b) => a - b),
    installments: data.isInstallment
      ? { count: data.installmentsCount }
      : undefined
  };
}

function updatePayload(
  data: TransactionFormValues,
  transactionId: number,
  date: string
): UpdateTransactionParams {
  return {
    ...transactionFields(data, date),
    id: transactionId,
    scope: data.scope,
    paymentMethodId:
      data.paymentMethodId === UNCHANGED_PAYMENT_METHOD
        ? undefined
        : data.paymentMethodId
  };
}

export function useTransactionForm({
  transaction,
  onSuccess
}: UseTransactionFormProps) {
  const form = useForm({
    resolver: zodResolver(
      transaction ? TransactionFormSchema : CreateTransactionFormSchema
    ),
    resetOptions: { keepDirtyValues: true },
    shouldFocusError: false,
    values: useMemo(
      () => transactionFormDefaultValues(transaction),
      [transaction]
    )
  });
  const [pendingUpdate, setPendingUpdate] =
    useState<TransactionFormValues | null>(null);
  const creation = useTransactionCreate({ successCallback: onSuccess });
  const { handleUpdateTransaction, isLoading: isUpdating } =
    useTransactionUpdate({ successCallback: onSuccess });
  const changeAmount = Boolean(form.formState.dirtyFields.amount);
  const changeDate = Boolean(form.formState.dirtyFields.transactionDate);
  const onSubmit = (data: TransactionFormValues) => {
    if (creation.isLoading || isUpdating) return;
    if (transaction?.installmentGroupId) {
      setPendingUpdate(data);
      return;
    }
    if (transaction) {
      void handleUpdateTransaction(
        updatePayload(data, transaction.id, data.transactionDate.toISOString())
      );
      return;
    }
    void creation.handleCreateTransaction(creationPayload(data));
  };
  async function confirmUpdate() {
    if (!transaction || !pendingUpdate || isUpdating) return;
    const date = `${calendarDateString(pendingUpdate.transactionDate)}T00:00:00.000Z`;
    const success = await handleUpdateTransaction({
      ...updatePayload(pendingUpdate, transaction.id, date),
      changeAmount,
      changeDate
    });
    if (success) setPendingUpdate(null);
    return success;
  }

  const saveButton = useRef<HTMLButtonElement>(null);

  function restoreSaveFocus(event: Event) {
    const button = saveButton.current;
    if (!button || button.disabled) return;
    event.preventDefault();
    button.focus();
  }

  function cancelUpdate() {
    setPendingUpdate(null);
  }

  const isLoading = creation.isLoading || isUpdating;
  const steps = useTransactionSteps({ form, isLoading, onSubmit });

  return {
    form,
    saveButton,
    restoreSaveFocus,
    steps,
    isLoading,
    duplicateConfirmation: creation.duplicateConfirmation,
    pendingUpdate,
    cancelUpdate,
    confirmUpdate,
    changeAmount,
    changeDate
  };
}
