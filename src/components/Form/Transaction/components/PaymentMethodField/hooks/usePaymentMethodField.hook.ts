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
  const paymentMethodId = useWatch({ control, name: "paymentMethodId" });
  const isKeepingCurrentMethod = paymentMethodId === UNCHANGED_PAYMENT_METHOD;
  const currentMethod = transaction?.paymentMethod;
  const selectedMethodId = isKeepingCurrentMethod
    ? currentMethod?.id
    : paymentMethodId;
  const archivedMethod =
    currentMethod?.isActive === false ? currentMethod : undefined;
  const query = useFindAllPaymentMethods();
  const activeMethods = query.isError
    ? []
    : query.methods.filter(
        ({ id, isActive }) => isActive && id !== archivedMethod?.id
      );
  const methods =
    currentMethod?.isActive &&
    !activeMethods.some(({ id }) => id === currentMethod.id)
      ? [currentMethod, ...activeMethods]
      : activeMethods;
  const focus = useRelationDialogFocus();
  const loadMoreRef = useInfiniteQueryObserver({
    fetchNextPage: query.fetchNextPage,
    hasNextPage: query.hasNextPage,
    isLoading: query.isFetchingNextPage
  });

  function selectMethod(id: number) {
    const nextPaymentMethodId =
      id === currentMethod?.id ? UNCHANGED_PAYMENT_METHOD : id;
    setValue("paymentMethodId", nextPaymentMethodId, {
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
    archivedMethodLabel:
      archivedMethod && formatPaymentMethodName(archivedMethod),
    isKeepingCurrentMethod,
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
