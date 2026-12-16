import { useId } from "react";
import { FolderTree } from "lucide-react";

import { Label } from "@/components/Label/Label.component";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/Select/ShadcnSelect/Select.component";
import type { Category } from "@/entities/category.entity";
import type { SubCategory } from "@/entities/subCategory.entity";

import {
  RelationFormDialog,
  type RelationDialogControls
} from "../RelationDialog/RelationFormDialog.component";
import { useSubCategoryForm } from "./hooks/useSubCategoryForm.hook";

export type SubCategoryFormParams = {
  categories: Pick<Category, "id" | "name">[];
  subCategory?: Pick<
    SubCategory,
    "id" | "name" | "description" | "color" | "icon" | "categoryId"
  >;
  onSuccess: () => void;
};

export function SubCategoryForm({
  categories,
  subCategory,
  onSuccess,
  ...dialog
}: SubCategoryFormParams & RelationDialogControls) {
  const {
    form,
    isLoading,
    handleSubmit,
    categoryId,
    setCategoryId,
    shouldSelectCategory
  } = useSubCategoryForm({ categories, subCategory, onSuccess });
  const categoryControlId = useId();
  const parentCategory = categories.find(
    (category) => category.id === categoryId
  );
  const description =
    shouldSelectCategory || !parentCategory
      ? "Escolha a categoria à qual esta subcategoria pertence."
      : `Vinculada à categoria ${parentCategory.name}.`;

  return (
    <RelationFormDialog
      {...dialog}
      title={subCategory ? "Editar subcategoria" : "Nova subcategoria"}
      description={description}
      nameExample="Ex.: Mercado"
      submitLabel={subCategory ? "Salvar alterações" : "Criar subcategoria"}
      symbol={FolderTree}
      form={form}
      onSubmit={handleSubmit}
      isSaving={isLoading}
    >
      {shouldSelectCategory ? (
        <div className="grid min-w-0 gap-2">
          <Label htmlFor={categoryControlId}>Categoria</Label>
          <Select
            value={categoryId?.toString()}
            onValueChange={(value) => setCategoryId(Number(value))}
            required
          >
            <SelectTrigger
              id={categoryControlId}
              className="border-muted-foreground/80 dark:border-muted-foreground/80 w-full data-[size=default]:h-11"
            >
              <SelectValue placeholder="Selecione a categoria" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id.toString()}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : null}
    </RelationFormDialog>
  );
}
