import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import type { PaymentMethod } from "@/entities/paymentMethod.entity";
import type { Transaction } from "@/entities/transaction.entity";
import { useInfiniteQueryObserver } from "@/hooks/useInfiniteQueryObserver.hook";
import { useArchivePaymentMethod } from "@/store/requests/paymentMethod/useArchivePaymentMethod.request";
import { useFindAllPaymentMethods } from "@/store/requests/paymentMethod/useFindAllPaymentMethods.request";
import { formatPaymentMethodName } from "@/utils/paymentMethod.utils";

import {
  UNCHANGED_PAYMENT_METHOD,
  type TransactionFormSchemaType
} from "../../../TransactionForm.schema";
import { useRelationDialogFocus } from "../../RelationSelection/hooks/useRelationDialogFocus.hook";

type PaymentMethodDialog =
  | { action: "create" }
  | { action: "edit"; method: PaymentMethod }
  | { action: "archive"; method: PaymentMethod };

export function usePaymentMethodField(transaction?: Transaction) {
  const { control, getValues, setValue } =
    useFormContext<TransactionFormSchemaType>();
  const [dialog, setDialog] = useState<PaymentMethodDialog | null>(null);
  const { handleArchivePaymentMethod, isLoading: isArchiving } =
    useArchivePaymentMethod();
  const selectedMethodId = useWatch({ control, name: "paymentMethodId" });
  const query = useFindAllPaymentMethods();
  const methods = query.methods.filter(({ isActive }) => isActive);
  const focus = useRelationDialogFocus();
  const loadMoreRef = useInfiniteQueryObserver({
    fetchNextPage: query.fetchNextPage,
    hasNextPage: query.hasNextPage,
    isLoading: query.isFetchingNextPage
  });
  const method = transaction?.paymentMethod;
  const currentMethodLabel = method
    ? `Manter atual · ${formatPaymentMethodName(method)}`
    : "Manter método atual";
  const currentMethod = transaction
    ? {
        label: currentMethodLabel,
        isSelected: selectedMethodId === UNCHANGED_PAYMENT_METHOD
      }
    : undefined;

  function selectMethod(id: number) {
    setValue("paymentMethodId", id, {
      shouldDirty: true,
      shouldValidate: true
    });
  }

  function closeDialog() {
    setDialog(null);
  }

  function openCreation() {
    setDialog({ action: "create" });
  }

  function openEdition(method: PaymentMethod) {
    setDialog({ action: "edit", method });
  }

  function openArchive(method: PaymentMethod) {
    setDialog({ action: "archive", method });
  }

  function keepCurrentMethod() {
    selectMethod(UNCHANGED_PAYMENT_METHOD);
  }

  function loadMore() {
    void query.fetchNextPage();
  }

  function handleSave(created?: PaymentMethod) {
    if (created) selectMethod(created.id);
    closeDialog();
  }

  async function confirmArchive() {
    if (dialog?.action !== "archive") return;
    const { id } = dialog.method;
    const archived = await handleArchivePaymentMethod(id);
    if (archived !== true) return archived;

    if (getValues("paymentMethodId") === id)
      selectMethod(UNCHANGED_PAYMENT_METHOD);
    closeDialog();
    return true;
  }

  return {
    control,
    dialog,
    openCreation,
    openEdition,
    openArchive,
    closeDialog,
    handleSave,
    selectMethod,
    selectedMethodId,
    currentMethod,
    keepCurrentMethod,
    confirmArchive,
    isArchiving,
    focus,
    catalog: {
      methods,
      isLoading: query.isLoading,
      isError: query.isError,
      isFetchingNextPage: query.isFetchingNextPage,
      refetch: query.refetch,
      canLoadMore: query.hasNextPage && !query.isError,
      loadMoreRef,
      loadMore
    }
  };
}
