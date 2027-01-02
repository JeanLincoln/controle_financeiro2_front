import { useFormContext, useWatch } from "react-hook-form";

import type { Transaction } from "@/entities/transaction.entity";

import type { TransactionFormSchemaType } from "../../../TransactionForm.schema";

const FIRST_CALENDAR_MONTH = new Date(1900, 0, 1);
const DATE_RANGE_YEARS = 20;
const INSTALLMENT_COUNT_FIELD = "installmentsCount" as const;

export function useTransactionDetails(transaction?: Transaction) {
  const { control } = useFormContext<TransactionFormSchemaType>();
  const [isInstallment, transactionDate] = useWatch({
    control,
    name: ["isInstallment", "transactionDate"]
  });
  const editingInstallment = Boolean(transaction?.installmentGroupId);
  const usesInstallmentDates = isInstallment || editingInstallment;
  const dateLabel = usesInstallmentDates
    ? "Data da primeira parcela"
    : "Data da transação";
  const amountLabel = usesInstallmentDates ? "Valor total" : "Valor";
  const lastCalendarYear = Math.max(
    new Date().getFullYear() + DATE_RANGE_YEARS,
    transactionDate?.getFullYear() ?? 0
  );

  return {
    control,
    dateLabel,
    amountLabel,
    installmentValidationDependency: isInstallment
      ? INSTALLMENT_COUNT_FIELD
      : undefined,
    firstCalendarMonth: FIRST_CALENDAR_MONTH,
    lastCalendarMonth: new Date(lastCalendarYear, 11, 31)
  };
}
