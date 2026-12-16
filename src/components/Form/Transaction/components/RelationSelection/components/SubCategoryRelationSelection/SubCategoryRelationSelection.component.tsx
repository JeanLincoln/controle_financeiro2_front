import { SubCategoryForm } from "@/components/Form/SubCategory/SubCategory.form";
import type { Category } from "@/entities/category.entity";
import type { SubCategory } from "@/entities/subCategory.entity";

import { useRelationDialogFocus } from "../../hooks/useRelationDialogFocus.hook";
import { useSubCategoryRelationSelection } from "../../hooks/useSubCategoryRelationSelection.hook";
import { RelationDeleteDialog } from "../RelationDeleteDialog/RelationDeleteDialog.component";
import { RelationListHeader } from "../RelationListHeader/RelationListHeader.component";
import { RelationListState } from "../RelationListState/RelationListState.component";
import { RelationOptionCard } from "../RelationOptionCard/RelationOptionCard.component";

type SubCategoryRelationSelectionProps = {
  selectedCategories: Category[];
  subCategories: SubCategory[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
};

export function SubCategoryRelationSelection({
  selectedCategories,
  subCategories,
  isLoading,
  isError,
  onRetry
}: SubCategoryRelationSelectionProps) {
  const {
    subCategoryDialogSubCategory,
    isSubCategoryDialogOpen,
    openSubCategoryCreationDialog,
    openSubCategoryEditionDialog,
    handleSubCategoryDialogOpenChange,
    handleSubCategorySuccess,
    subCategoriesIds,
    toggleSubCategorySelection,
    subCategoryPendingDeletion,
    isDeletingSubCategory,
    openSubCategoryDeletionDialog,
    handleSubCategoryDeletionDialogOpenChange,
    confirmSubCategoryDeletion
  } = useSubCategoryRelationSelection();
  const { rememberTrigger, restoreFocus, createButton } =
    useRelationDialogFocus();
  return (
    <div
      className="space-y-2"
      onFocusCapture={rememberTrigger}
      onPointerDownCapture={rememberTrigger}
    >
      <RelationListHeader
        ref={createButton}
        action="Nova subcategoria"
        description="Selecione uma ou mais."
        onCreate={openSubCategoryCreationDialog}
        disabled={selectedCategories.length === 0}
      />
      <RelationListState
        relation="subCategory"
        isLoading={isLoading}
        isError={isError}
        isEmpty={subCategories.length === 0}
        onRetry={onRetry}
      >
        <div className="grid grid-cols-1 gap-1">
          {subCategories.map((subCategory) => (
            <RelationOptionCard
              key={subCategory.id}
              option={subCategory}
              isSelected={subCategoriesIds.includes(subCategory.id)}
              onSelect={() => toggleSubCategorySelection(subCategory.id)}
              onEdit={() =>
                openSubCategoryEditionDialog({
                  categories: selectedCategories,
                  subCategory,
                  onSuccess: handleSubCategorySuccess
                })
              }
              onDelete={() => openSubCategoryDeletionDialog(subCategory)}
            />
          ))}
        </div>
      </RelationListState>
      {isSubCategoryDialogOpen && (
        <SubCategoryForm
          onCloseAutoFocus={restoreFocus}
          onCancel={() => handleSubCategoryDialogOpenChange(false)}
          categories={
            subCategoryDialogSubCategory?.categories ?? selectedCategories
          }
          subCategory={subCategoryDialogSubCategory?.subCategory}
          onSuccess={handleSubCategorySuccess}
        />
      )}
      {subCategoryPendingDeletion && (
        <RelationDeleteDialog
          relationType="subcategoria"
          relationName={subCategoryPendingDeletion.name}
          onCancel={() => handleSubCategoryDeletionDialogOpenChange(false)}
          onCloseAutoFocus={restoreFocus}
          isLoading={isDeletingSubCategory}
          onConfirm={confirmSubCategoryDeletion}
        />
      )}
    </div>
  );
}
