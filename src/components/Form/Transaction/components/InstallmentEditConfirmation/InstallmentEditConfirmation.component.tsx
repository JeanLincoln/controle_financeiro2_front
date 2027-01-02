import { CalendarRange } from "lucide-react";

import type { Transaction } from "@/entities/transaction.entity";
import {
  calendarDateString,
  formatInstallmentAmount,
  formatInstallmentDate
} from "@/utils/installments.utils";

import type { TransactionFormValues } from "../../hooks/useTransactionForm.hook";
import { UNCHANGED_PAYMENT_METHOD } from "../../TransactionForm.schema";
import { TransactionConfirmationDialog } from "../TransactionConfirmationDialog/TransactionConfirmationDialog.component";

interface InstallmentEditConfirmationProps {
  transaction: Transaction;
  remainingCount: number;
  pending: TransactionFormValues;
  onCancel: () => void;
  onConfirm: () => Promise<boolean | undefined>;
  onCloseAutoFocus: (event: Event) => void;
  isLoading: boolean;
}

export function InstallmentEditConfirmation({
  transaction,
  remainingCount,
  pending,
  onCancel,
  onConfirm,
  onCloseAutoFocus,
  isLoading
}: InstallmentEditConfirmationProps) {
  return (
    <TransactionConfirmationDialog
      title="Revisar edição da compra parcelada"
      description={
        remainingCount === 1
          ? "A edição vale para a parcela restante."
          : `A edição vale para todas as parcelas existentes (${remainingCount}).`
      }
      symbol={CalendarRange}
      cancelLabel="Voltar à edição"
      confirmLabel="Confirmar edição"
      errorMessage="Não foi possível atualizar o parcelamento. Tente novamente."
      canConfirm={remainingCount > 0}
      isLoading={isLoading}
      onCancel={onCancel}
      onConfirm={onConfirm}
      onCloseAutoFocus={onCloseAutoFocus}
    >
      <dl className="divide-y rounded-lg border text-sm tabular-nums">
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-3 py-2.5">
          <dt className="text-muted-foreground">Método de pagamento</dt>
          <dd className="font-medium">
            {pending.paymentMethodId === UNCHANGED_PAYMENT_METHOD
              ? "Método atual mantido"
              : "Aplicar a todas as parcelas"}
          </dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-3 py-2.5">
          <dt className="text-muted-foreground">Total atual</dt>
          <dd className="font-medium">
            {formatInstallmentAmount(transaction.amount)}
          </dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-3 py-2.5">
          <dt className="text-muted-foreground">Total após edição</dt>
          <dd className="font-medium">
            {formatInstallmentAmount(pending.amount)}
          </dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-3 py-2.5">
          <dt className="text-muted-foreground">Data da primeira parcela</dt>
          <dd className="font-medium">
            {formatInstallmentDate(calendarDateString(pending.transactionDate))}
          </dd>
        </div>
      </dl>
    </TransactionConfirmationDialog>
  );
}
