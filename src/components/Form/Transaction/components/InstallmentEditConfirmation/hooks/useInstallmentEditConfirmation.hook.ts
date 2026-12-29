import {
  InstallmentScope,
  type Transaction
} from "@/entities/transaction.entity";
import { useInstallmentSelection } from "@/store/requests/transaction/useInstallmentSelection.request";
import { calendarDateString } from "@/utils/installments.utils";

import type { TransactionFormValues } from "../../../hooks/useTransactionForm.hook";
import { UNCHANGED_PAYMENT_METHOD } from "../../../TransactionForm.schema";

export interface UseInstallmentEditConfirmationOptions {
  transaction: Transaction;
  pending: TransactionFormValues;
  changeAmount: boolean;
  changeDate: boolean;
}

export function useInstallmentEditConfirmation({
  transaction,
  pending,
  changeAmount,
  changeDate
}: UseInstallmentEditConfirmationOptions) {
  const selection = useInstallmentSelection(transaction, pending.scope);
  const count = selection.selected.length;
  const selectionAvailable = !selection.isLoading && !selection.isError;
  const single = pending.scope === InstallmentScope.SINGLE;
  const updatesAmount = single || changeAmount;
  const updatesDate = single || changeDate;
  const groupDateLabel = updatesDate
    ? "Primeira data da sequência"
    : "Datas das parcelas";

  return {
    count,
    isLoading: selection.isLoading,
    showError: !selection.isLoading && selection.isError,
    isEmpty: selectionAvailable && count === 0,
    retry: selection.refetch,
    ready: selectionAvailable && count > 0,
    keepsPaymentMethod: pending.paymentMethodId === UNCHANGED_PAYMENT_METHOD,
    totalAmount: selection.totalAmount,
    newAmount: updatesAmount ? pending.amount : null,
    newTotal: updatesAmount
      ? (Math.round(pending.amount * 100) * count) / 100
      : null,
    dateLabel: single ? "Data da parcela" : groupDateLabel,
    newDate: updatesDate ? calendarDateString(pending.transactionDate) : null,
    reschedulesGroup: !single && changeDate
  };
}
