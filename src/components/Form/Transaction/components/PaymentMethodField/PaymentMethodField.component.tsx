import { Archive } from "lucide-react";

import { Button } from "@/components/Button/Button.component";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormMessage
} from "@/components/Form/Form.component";
import { PaymentMethodForm } from "@/components/Form/PaymentMethod/PaymentMethod.form";
import type { Transaction } from "@/entities/transaction.entity";

import { RelationListHeader } from "../RelationSelection/components/RelationListHeader/RelationListHeader.component";
import { RelationListState } from "../RelationSelection/components/RelationListState/RelationListState.component";
import { RelationOptionCard } from "../RelationSelection/components/RelationOptionCard/RelationOptionCard.component";
import { TransactionConfirmationDialog } from "../TransactionConfirmationDialog/TransactionConfirmationDialog.component";
import { usePaymentMethodField } from "./hooks/usePaymentMethodField.hook";

interface PaymentMethodFieldProps {
  transaction?: Transaction;
}

export function PaymentMethodField({ transaction }: PaymentMethodFieldProps) {
  const {
    control,
    dialog,
    openCreation,
    openEdition,
    openArchive,
    closeDialog,
    handleSave,
    selectMethod,
    selectedMethodId,
    archivedMethodLabel,
    isKeepingCurrentMethod,
    keepCurrentMethod,
    confirmArchive,
    isArchiving,
    focus: { rememberTrigger, restoreFocus, createButton },
    catalog
  } = usePaymentMethodField(transaction);

  return (
    <FormField
      control={control}
      name="paymentMethodId"
      render={({ field }) => (
        <FormItem className="grid-cols-1">
          <FormControl>
            <div
              ref={field.ref}
              tabIndex={-1}
              className="space-y-2"
              onFocusCapture={rememberTrigger}
              onPointerDownCapture={rememberTrigger}
            >
              <RelationListHeader
                ref={createButton}
                action="Novo método de pagamento"
                description="Escolha como a transação foi paga ou recebida."
                onCreate={openCreation}
              />
              {archivedMethodLabel && (
                <Button
                  type="button"
                  variant={isKeepingCurrentMethod ? "secondary" : "outline"}
                  className="h-auto min-h-10 max-w-full text-left whitespace-normal"
                  aria-pressed={isKeepingCurrentMethod}
                  onClick={keepCurrentMethod}
                >
                  Manter atual · {archivedMethodLabel}
                </Button>
              )}
              {transaction?.installmentGroupId && (
                <FormDescription>
                  Se você conservar a seleção original, cada parcela mantém seu
                  método de pagamento.
                </FormDescription>
              )}
              <RelationListState
                relation="paymentMethod"
                isLoading={catalog.isLoading}
                isError={catalog.isError}
                isEmpty={catalog.methods.length === 0}
                onRetry={catalog.refetch}
                children={null}
              />
              {catalog.methods.length > 0 && (
                <div className="grid grid-cols-1 gap-1">
                  {catalog.methods.map((method) => (
                    <RelationOptionCard
                      key={method.id}
                      option={method}
                      isSelected={selectedMethodId === method.id}
                      onSelect={() => selectMethod(method.id)}
                      onEdit={() => openEdition(method)}
                      onDelete={() => openArchive(method)}
                      archive
                    />
                  ))}
                </div>
              )}
              {catalog.canLoadMore && (
                <Button
                  ref={catalog.loadMoreRef}
                  type="button"
                  variant="ghost"
                  className="w-full"
                  disabled={catalog.isFetchingNextPage}
                  onClick={catalog.loadMore}
                >
                  {catalog.isFetchingNextPage ? "Carregando…" : "Carregar mais"}
                </Button>
              )}
              {dialog && dialog.action !== "archive" && (
                <PaymentMethodForm
                  method={dialog.action === "edit" ? dialog.method : undefined}
                  onClose={closeDialog}
                  onCloseAutoFocus={restoreFocus}
                  onSuccess={handleSave}
                />
              )}
              {dialog?.action === "archive" && (
                <TransactionConfirmationDialog
                  title="Arquivar método de pagamento?"
                  description="Ele deixará de aparecer em novas seleções. As transações que já usam o método manterão seu histórico."
                  confirmLabel="Arquivar método"
                  busyLabel="Arquivando…"
                  errorMessage="Não foi possível arquivar o método de pagamento."
                  symbol={Archive}
                  isLoading={isArchiving}
                  onCancel={closeDialog}
                  onConfirm={confirmArchive}
                  onCloseAutoFocus={restoreFocus}
                >
                  <p className="bg-muted/60 rounded-md border px-3 py-2 text-sm font-medium wrap-anywhere">
                    {dialog.method.name}
                  </p>
                </TransactionConfirmationDialog>
              )}
            </div>
          </FormControl>
          <FormMessage role="alert" />
        </FormItem>
      )}
    />
  );
}
