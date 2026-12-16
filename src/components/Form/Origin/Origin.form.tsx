import { Building2 } from "lucide-react";

import type { Origin } from "@/entities/origin.entity";

import {
  RelationFormDialog,
  type RelationDialogControls
} from "../RelationDialog/RelationFormDialog.component";
import { useOriginForm } from "./hooks/useOriginForm.hook";

type OriginFormProps = {
  origin?: OriginFormOrigin;
  onSuccess?: (origin?: Origin) => void;
};

export type OriginFormOrigin = Pick<
  Origin,
  "id" | "name" | "description" | "color" | "icon"
>;

export function OriginForm({
  origin,
  onSuccess,
  ...dialog
}: OriginFormProps & RelationDialogControls) {
  const { form, isLoading, onSubmit } = useOriginForm({
    origin,
    successCallback: onSuccess
  });

  return (
    <RelationFormDialog
      {...dialog}
      title={origin ? "Editar origem" : "Nova origem"}
      description="Identifique a conta ou o meio de pagamento."
      nameExample="Ex.: Conta corrente"
      submitLabel={origin ? "Salvar alterações" : "Criar origem"}
      symbol={Building2}
      form={form}
      onSubmit={onSubmit}
      isSaving={isLoading}
    />
  );
}
