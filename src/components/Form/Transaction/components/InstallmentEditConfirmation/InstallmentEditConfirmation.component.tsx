import { CalendarRange, LoaderCircle } from "lucide-react";

import { Button } from "@/components/Button/Button.component";
import { InstallmentScope } from "@/entities/transaction.entity";
import {
  formatInstallmentAmount,
  formatInstallmentDate
} from "@/utils/installments.utils";

import { TransactionConfirmationDialog } from "../TransactionConfirmationDialog/TransactionConfirmationDialog.component";
import {
  useInstallmentEditConfirmation,
  type UseInstallmentEditConfirmationOptions
} from "./hooks/useInstallmentEditConfirmation.hook";

interface InstallmentEditConfirmationProps
  extends UseInstallmentEditConfirmationOptions {
  onCancel: () => void;
  onConfirm: () => Promise<boolean | undefined>;
  onCloseAutoFocus: (event: Event) => void;
  isLoading: boolean;
}

const scopeLabels = {
  [InstallmentScope.SINGLE]: "Somente esta parcela",
  [InstallmentScope.THIS_AND_FOLLOWING]: "Esta parcela e as seguintes",
  [InstallmentScope.ALL]: "Todas as parcelas existentes"
};

export function InstallmentEditConfirmation({
  transaction,
  pending,
  onCancel,
  onConfirm,
  onCloseAutoFocus,
  isLoading,
  changeAmount,
  changeDate
}: InstallmentEditConfirmationProps) {
  const {
    count,
    isLoading: isLoadingSelection,
    showError,
    isEmpty,
    retry,
    ready,
    keepsPaymentMethod,
    totalAmount,
    newAmount,
    newTotal,
    dateLabel,
    newDate,
    reschedulesGroup
  } = useInstallmentEditConfirmation({
    transaction,
    pending,
    changeAmount,
    changeDate
  });
  const description =
    "Nome, descrição, tipo, origem, categorias e subcategorias serão aplicados ao escopo escolhido.";

  return (
    <TransactionConfirmationDialog
      title="Revisar edição de parcelas"
      description={description}
      symbol={CalendarRange}
      cancelLabel="Voltar à edição"
      confirmLabel="Confirmar edição"
      errorMessage="Não foi possível atualizar as parcelas. Tente novamente."
      canConfirm={ready}
      isLoading={isLoading}
      onCancel={onCancel}
      onConfirm={onConfirm}
      onCloseAutoFocus={onCloseAutoFocus}
    >
      {isLoadingSelection && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-md border p-3 text-sm"
        >
          <LoaderCircle
            className="size-4 motion-safe:animate-spin"
            aria-hidden="true"
          />{" "}
          Carregando parcelas…
        </p>
      )}
      {showError && (
        <div className="space-y-3 rounded-md border p-3">
          <p role="alert" className="text-destructive text-sm">
            Não foi possível conferir as parcelas.
          </p>
          <Button type="button" variant="outline" onClick={retry}>
            Tentar novamente
          </Button>
        </div>
      )}
      {isEmpty && (
        <p role="alert" className="rounded-md border p-3 text-sm">
          Nenhuma parcela disponível. Volte à edição e confira o parcelamento.
        </p>
      )}
      {ready && (
        <div className="overflow-hidden rounded-lg border text-sm">
          <div className="bg-muted/60 space-y-1 border-b px-3 py-2.5">
            <p className="font-semibold">
              {count}{" "}
              {count === 1 ? "parcela selecionada" : "parcelas selecionadas"}
            </p>
            <p className="text-muted-foreground">
              {scopeLabels[pending.scope]}
            </p>
          </div>
          <dl className="divide-y tabular-nums">
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-3 py-2.5">
              <dt className="text-muted-foreground">Método de pagamento</dt>
              <dd className="font-medium">
                {keepsPaymentMethod
                  ? "Métodos mantidos"
                  : "Aplicar o método escolhido"}
              </dd>
            </div>
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-3 py-2.5">
              <dt className="text-muted-foreground">Total atual</dt>
              <dd className="font-medium">
                {formatInstallmentAmount(totalAmount)}
              </dd>
            </div>
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-3 py-2.5">
              <dt className="text-muted-foreground">Valor por parcela</dt>
              <dd className="font-medium">
                {newAmount !== null
                  ? formatInstallmentAmount(newAmount)
                  : "Valores mantidos"}
              </dd>
            </div>
            {newTotal !== null && (
              <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-3 py-2.5">
                <dt className="text-muted-foreground">Total após edição</dt>
                <dd className="font-semibold">
                  {formatInstallmentAmount(newTotal)}
                </dd>
              </div>
            )}
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-3 py-2.5">
              <dt className="text-muted-foreground">{dateLabel}</dt>
              <dd className="font-medium">
                {newDate ? formatInstallmentDate(newDate) : "Datas mantidas"}
              </dd>
            </div>
          </dl>
          {reschedulesGroup && (
            <p className="text-muted-foreground border-t px-3 py-2.5">
              A data informada inicia a sequência. As demais seguem a numeração
              mensal original, inclusive os intervalos de parcelas excluídas.
            </p>
          )}
        </div>
      )}
    </TransactionConfirmationDialog>
  );
}
