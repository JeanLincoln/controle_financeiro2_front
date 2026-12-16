import { Trash2 } from "lucide-react";

import { TransactionConfirmationDialog } from "../../../TransactionConfirmationDialog/TransactionConfirmationDialog.component";

interface RelationDeleteDialogProps {
  onCancel: () => void;
  relationName: string;
  relationType: "origem" | "categoria" | "subcategoria";
  isLoading: boolean;
  onConfirm: () => Promise<boolean | string | undefined>;
  onCloseAutoFocus: (event: Event) => void;
}

export function RelationDeleteDialog({
  onCancel,
  relationName,
  relationType,
  isLoading,
  onConfirm,
  onCloseAutoFocus
}: RelationDeleteDialogProps) {
  return (
    <TransactionConfirmationDialog
      title={`Excluir ${relationType}?`}
      description="Esta ação é permanente."
      symbol={Trash2}
      destructive
      confirmLabel={`Excluir ${relationType}`}
      busyLabel="Excluindo…"
      errorMessage={`Não foi possível excluir a ${relationType}.`}
      isLoading={isLoading}
      onCancel={onCancel}
      onConfirm={onConfirm}
      onCloseAutoFocus={onCloseAutoFocus}
    >
      <p className="bg-muted/60 rounded-md border px-3 py-2 text-sm font-medium wrap-anywhere">
        {relationName}
      </p>
    </TransactionConfirmationDialog>
  );
}
