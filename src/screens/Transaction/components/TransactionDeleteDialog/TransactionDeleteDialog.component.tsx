import { Trash, X } from "lucide-react";

import {
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "@/components/AlertDialog/AlertDialog.component";
import { Button } from "@/components/Button/Button.component";
import { InstallmentScopeSelect } from "@/components/Form/Transaction/components/InstallmentScope/InstallmentScope.component";

import {
  useTransactionDeleteDialog,
  type UseTransactionDeleteDialogOptions
} from "./hooks/useTransactionDeleteDialog.hook";

export function TransactionDeleteDialog(
  props: UseTransactionDeleteDialogOptions
) {
  return <TransactionDeleteContent key={props.transactionId} {...props} />;
}
function TransactionDeleteContent({
  transactionId,
  onClose
}: UseTransactionDeleteDialogOptions) {
  const {
    scope,
    setScope,
    isGroup,
    isDeleting,
    isChecking,
    showPreviewError,
    previewAvailable,
    canDelete,
    affectedSummary,
    retry,
    confirmDeletion
  } = useTransactionDeleteDialog({ transactionId, onClose });
  return (
    <AlertDialogContent
      onEscapeKeyDown={(event) => {
        if (isDeleting) event.preventDefault();
      }}
    >
      <AlertDialogHeader>
        <AlertDialogTitle>
          Excluir {isGroup ? "parcelas" : "transação"}?
        </AlertDialogTitle>
        <AlertDialogDescription>
          A exclusão é definitiva. As parcelas restantes mantêm os números e
          valores atuais.
        </AlertDialogDescription>
      </AlertDialogHeader>
      {isGroup && (
        <InstallmentScopeSelect
          value={scope}
          onChange={setScope}
          disabled={isDeleting}
        />
      )}
      {isChecking && <p>Conferindo lançamentos…</p>}
      {showPreviewError && (
        <div>
          <p>Não foi possível conferir os lançamentos.</p>
          <Button type="button" onClick={retry}>
            Tentar novamente
          </Button>
        </div>
      )}
      {previewAvailable && affectedSummary && (
        <p className="text-sm">{affectedSummary}</p>
      )}
      <AlertDialogFooter>
        <AlertDialogCancel asChild>
          <Button
            type="button"
            variant="outline"
            disabled={isDeleting}
            onClick={onClose}
          >
            <X className="h-4 w-4" />
            Cancelar
          </Button>
        </AlertDialogCancel>
        <Button
          type="button"
          variant="destructive"
          disabled={!canDelete}
          onClick={confirmDeletion}
        >
          <Trash className="h-4 w-4" />
          {isDeleting ? "Excluindo…" : "Confirmar exclusão"}
        </Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  );
}
