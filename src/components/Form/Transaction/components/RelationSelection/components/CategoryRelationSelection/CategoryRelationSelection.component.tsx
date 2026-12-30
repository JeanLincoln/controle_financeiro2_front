import { CategoryForm } from "@/components/Form/Category/Category.form";
import type { CategoryFormParams } from "@/components/Form/Category/hooks/useCategoryForm.hook";
import type { SubCategory } from "@/entities/subCategory.entity";

import { useCategoryRelationSelection } from "../../hooks/useCategoryRelationSelection.hook";
import { useRelationDialogFocus } from "../../hooks/useRelationDialogFocus.hook";
import { RelationDeleteDialog } from "../RelationDeleteDialog/RelationDeleteDialog.component";
import { RelationListHeader } from "../RelationListHeader/RelationListHeader.component";
import { RelationListState } from "../RelationListState/RelationListState.component";
import { RelationOptionCard } from "../RelationOptionCard/RelationOptionCard.component";

type CategoryRelationSelectionProps = {
  categories: CategoryFormParams[];
  subCategories: SubCategory[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
};

export function CategoryRelationSelection({
  categories,
  subCategories,
  isLoading,
  isError,
  onRetry
}: CategoryRelationSelectionProps) {
  const {
    categoryDialogCategory,
    isCategoryDialogOpen,
    openCategoryCreationDialog,
    openCategoryEditionDialog,
    handleCategoryDialogOpenChange,
    handleCategorySuccess,
    toggleCategorySelection,
    categoriesIds,
    categoryPendingDeletion,
    isDeletingCategory,
    openCategoryDeletionDialog,
    handleCategoryDeletionDialogOpenChange,
    confirmCategoryDeletion
  } = useCategoryRelationSelection({ subCategories });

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
        action="Nova categoria"
        description="Selecione uma ou mais."
        onCreate={openCategoryCreationDialog}
      />
      <RelationListState
        relation="category"
        isLoading={isLoading}
        isError={isError}
        isEmpty={categories.length === 0}
        onRetry={onRetry}
      >
        <div className="grid grid-cols-1 gap-1">
          {categories.map((category) => (
            <RelationOptionCard
              key={category.id}
              option={category}
              isSelected={categoriesIds.includes(category.id)}
              onSelect={() => toggleCategorySelection(category.id)}
              onEdit={() => openCategoryEditionDialog(category)}
              onDelete={() => openCategoryDeletionDialog(category)}
            />
          ))}
        </div>
      </RelationListState>
      {isCategoryDialogOpen && (
        <CategoryForm
          onCloseAutoFocus={restoreFocus}
          onCancel={() => handleCategoryDialogOpenChange(false)}
          category={categoryDialogCategory ?? undefined}
          onSuccess={handleCategorySuccess}
        />
      )}
      {categoryPendingDeletion && (
        <RelationDeleteDialog
          relationType="categoria"
          relationName={categoryPendingDeletion.name}
          onCancel={() => handleCategoryDeletionDialogOpenChange(false)}
          onCloseAutoFocus={restoreFocus}
          isLoading={isDeletingCategory}
          onConfirm={confirmCategoryDeletion}
        />
      )}
    </div>
  );
}
