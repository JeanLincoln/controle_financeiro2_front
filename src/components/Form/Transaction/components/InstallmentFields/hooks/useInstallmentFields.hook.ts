import { useFormContext, useWatch } from "react-hook-form";

import {
  calendarDateString,
  installmentPreview
} from "@/utils/installments.utils";

import {
  MIN_INSTALLMENTS,
  type TransactionFormSchemaType
} from "../../../TransactionForm.schema";

export function useInstallmentFields() {
  const { control, setValue } = useFormContext<TransactionFormSchemaType>();
  const [enabled, date, amount, count] = useWatch({
    control,
    name: ["isInstallment", "transactionDate", "amount", "installmentsCount"]
  });
  const preview =
    enabled && date && Number.isFinite(date.getTime())
      ? installmentPreview(amount, count, calendarDateString(date))
      : [];

  function changeInstallment(
    checked: boolean,
    onChange: (value: boolean) => void
  ) {
    onChange(checked);
    if (!checked) {
      setValue("installmentsCount", MIN_INSTALLMENTS, { shouldValidate: true });
    }
  }

  return { control, enabled, amount, preview, changeInstallment };
}
