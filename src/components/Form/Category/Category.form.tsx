import { Tags } from "lucide-react";

import {
  RelationFormDialog,
  type RelationDialogControls
} from "../RelationDialog/RelationFormDialog.component";
import {
  useCategoryForm,
  type CategoryFormParams
} from "./hooks/useCategoryForm.hook";

export type CategoryFormProps = {
  category?: CategoryFormParams;
  onSuccess: (categoryId?: number) => void;
};

export function CategoryForm({
  category,
  onSuccess,
  ...dialog
}: CategoryFormProps & RelationDialogControls) {
  const { form, isLoading, handleSubmit } = useCategoryForm({
    category,
    onSuccess
  });

  return (
    <RelationFormDialog
      {...dialog}
      title={category ? "Editar categoria" : "Nova categoria"}
      description="Agrupe lançamentos de um mesmo assunto."
      nameExample="Ex.: Alimentação"
      submitLabel={category ? "Salvar alterações" : "Criar categoria"}
      symbol={Tags}
      form={form}
      onSubmit={handleSubmit}
      isSaving={isLoading}
    />
  );
}
