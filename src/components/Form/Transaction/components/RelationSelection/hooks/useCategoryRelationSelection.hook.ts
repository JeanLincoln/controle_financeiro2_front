import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import type { CategoryFormParams } from "@/components/Form/Category/hooks/useCategoryForm.hook";
import { useDeleteCategory } from "@/store/requests/category/useDeleteCategory.request";

import type { TransactionFormSchemaType } from "../../../TransactionForm.schema";
import { RELATION_GROUPS } from "./useRelationSelection.hook";

export const useCategoryRelationSelection = () => {
  const { control, setValue } = useFormContext<TransactionFormSchemaType>();
  const { handleDeleteCategory, isLoading: isDeletingCategory } =
    useDeleteCategory();

  const [categoryDialogCategory, setCategoryDialogCategory] =
    useState<CategoryFormParams | null>(null);
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [categoryPendingDeletion, setCategoryPendingDeletion] =
    useState<CategoryFormParams | null>(null);

  const categoryIds = useWatch({
    control,
    name: RELATION_GROUPS.CATEGORIES
  });
  const openCategoryCreationDialog = () => {
    setCategoryDialogCategory(null);
    setIsCategoryDialogOpen(true);
  };

  const openCategoryEditionDialog = (category: CategoryFormParams) => {
    setCategoryDialogCategory(category);
    setIsCategoryDialogOpen(true);
  };

  const handleCategoryDialogOpenChange = (isOpen: boolean) => {
    setIsCategoryDialogOpen(isOpen);

    if (!isOpen) {
      setCategoryDialogCategory(null);
    }
  };

  const toggleCategorySelection = (categoryId: number) => {
    const isRemovingCategory = categoryIds.includes(categoryId);
    const updatedValues = isRemovingCategory
      ? categoryIds.filter((selectedValue) => selectedValue !== categoryId)
      : [...categoryIds, categoryId];

    setValue(RELATION_GROUPS.CATEGORIES, updatedValues, {
      shouldDirty: true
    });
  };

  const handleCategorySuccess = (categoryId?: number) => {
    if (categoryId) {
      toggleCategorySelection(categoryId);
    }

    handleCategoryDialogOpenChange(false);
  };

  const openCategoryDeletionDialog = (category: CategoryFormParams) => {
    setCategoryPendingDeletion(category);
  };

  const handleCategoryDeletionDialogOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      setCategoryPendingDeletion(null);
    }
  };

  const confirmCategoryDeletion = async () => {
    if (!categoryPendingDeletion) return;

    const isDeleted = await handleDeleteCategory(categoryPendingDeletion.id);

    if (isDeleted !== true) return isDeleted;

    if (categoryIds.includes(categoryPendingDeletion.id)) {
      const updatedValues = categoryIds.filter(
        (selectedValue) => selectedValue !== categoryPendingDeletion.id
      );

      setValue(RELATION_GROUPS.CATEGORIES, updatedValues, {
        shouldDirty: true
      });
    }

    setCategoryPendingDeletion(null);
    return true;
  };

  return {
    categoryDialogCategory,
    isCategoryDialogOpen,
    openCategoryCreationDialog,
    openCategoryEditionDialog,
    handleCategoryDialogOpenChange,
    handleCategorySuccess,
    categoryIds,
    toggleCategorySelection,
    categoryPendingDeletion,
    isDeletingCategory,
    openCategoryDeletionDialog,
    handleCategoryDeletionDialogOpenChange,
    confirmCategoryDeletion
  };
};
