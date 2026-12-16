import { Copy } from "lucide-react";

import { TransactionConfirmationDialog } from "../TransactionConfirmationDialog/TransactionConfirmationDialog.component";

interface DuplicateTransactionConfirmationProps {
  onCancel: () => void;
  onConfirm: () => Promise<boolean | undefined>;
  onCloseAutoFocus: (event: Event) => void;
  isLoading: boolean;
}

export function DuplicateTransactionConfirmation({
  onCancel,
  onConfirm,
  onCloseAutoFocus,
  isLoading
}: DuplicateTransactionConfirmationProps) {
  return (
    <TransactionConfirmationDialog
      title="Possível transação duplicada"
      description="Uma transação com os mesmos dados foi registrada há pouco. Criar de novo vai adicionar outro lançamento."
      symbol={Copy}
      cancelLabel="Voltar ao formulário"
      confirmLabel="Criar mesmo assim"
      errorMessage="Não foi possível criar a transação. Tente novamente."
      isLoading={isLoading}
      onCancel={onCancel}
      onConfirm={onConfirm}
      onCloseAutoFocus={onCloseAutoFocus}
    />
  );
}
