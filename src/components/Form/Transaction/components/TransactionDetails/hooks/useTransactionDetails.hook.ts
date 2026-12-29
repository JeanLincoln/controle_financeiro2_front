import { useFormContext, useWatch } from "react-hook-form";

import {
  InstallmentScope,
  type Transaction
} from "@/entities/transaction.entity";

import type { TransactionFormSchemaType } from "../../../TransactionForm.schema";

const FIRST_CALENDAR_MONTH = new Date(1900, 0, 1);
const DATE_RANGE_YEARS = 20;
const INSTALLMENT_COUNT_FIELD = "installmentsCount" as const;

export function useTransactionDetails(transaction?: Transaction) {
  const { control } = useFormContext<TransactionFormSchemaType>();
  const [isInstallment, scope, transactionDate] = useWatch({
    control,
    name: ["isInstallment", "scope", "transactionDate"]
  });
  const editingInstallment = Boolean(transaction?.installmentGroupId);
  const editingMultiple =
    editingInstallment && scope !== InstallmentScope.SINGLE;
  const defaultDateLabel = isInstallment
    ? "Data da primeira parcela"
    : "Data da transação";
  const defaultAmountLabel = isInstallment ? "Valor total" : "Valor";
  const lastCalendarYear = Math.max(
    new Date().getFullYear() + DATE_RANGE_YEARS,
    transactionDate?.getFullYear() ?? 0
  );

  return {
    control,
    editingMultiple,
    dateLabel: editingMultiple
      ? "Primeira data da sequência"
      : defaultDateLabel,
    amountLabel: editingInstallment ? "Valor por parcela" : defaultAmountLabel,
    installmentValidationDependency: isInstallment
      ? INSTALLMENT_COUNT_FIELD
      : undefined,
    firstCalendarMonth: FIRST_CALENDAR_MONTH,
    lastCalendarMonth: new Date(lastCalendarYear, 11, 31)
  };
}
