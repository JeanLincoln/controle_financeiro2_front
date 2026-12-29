import { useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import type { Transaction } from "@/entities/transaction.entity";
import { useInfiniteQueryObserver } from "@/hooks/useInfiniteQueryObserver.hook";
import { useInfiniteFindAllCategories } from "@/store/requests/category/useInfiniteFindAllCategory.request";
import { useInfiniteFindAllOrigins } from "@/store/requests/origin/useInfiniteFindAllOrigin.request";
import { useInfiniteFindAllSubCategories } from "@/store/requests/subCategory/useInfiniteFindAllSubCategories.request";

import type { TransactionStepName } from "../../../hooks/useTransactionSteps.hook";
import type { TransactionFormSchemaType } from "../../../TransactionForm.schema";

export const RELATION_GROUPS = {
  ORIGIN: "originId",
  CATEGORIES: "categoriesIds",
  SUB_CATEGORIES: "subCategoriesIds"
} as const;

export function useRelationSelection(
  step: TransactionStepName,
  transaction?: Transaction
) {
  const { control } = useFormContext<TransactionFormSchemaType>();
  const [originId, categoriesIds, subCategoriesIds] = useWatch({
    control,
    name: ["originId", "categoriesIds", "subCategoriesIds"]
  });
  const originQuery = useInfiniteFindAllOrigins();
  const categoryQuery = useInfiniteFindAllCategories();
  const subCategoryQuery = useInfiniteFindAllSubCategories({ categoriesIds });
  const categoriesById = new Map(
    [...(transaction?.categories ?? []), ...categoryQuery.categories].map(
      (category) => [category.id, category]
    )
  );
  const selectedCategories = categoriesIds.flatMap((id) => {
    const category = categoriesById.get(id);
    return category ? [category] : [];
  });
  const relationListElement = useRef<HTMLDivElement>(null);
  const activeQuery = {
    originId: originQuery,
    categoriesIds: categoryQuery,
    subCategoriesIds: subCategoryQuery,
    details: originQuery,
    paymentMethodId: originQuery
  }[step];
  const setFetchRef = useInfiniteQueryObserver({
    fetchNextPage: activeQuery.fetchNextPage,
    hasNextPage: activeQuery.hasNextPage,
    isLoading: activeQuery.isFetchingNextPage,
    rootElement: relationListElement
  });
  const needsCategory =
    step === RELATION_GROUPS.SUB_CATEGORIES && categoriesIds.length === 0;

  function loadMore() {
    void activeQuery.fetchNextPage();
  }

  return {
    control,
    selectedCategories,
    needsCategory,
    categorySubCategories: [
      ...subCategoryQuery.subCategories,
      ...(transaction?.subCategories ?? [])
    ],
    originSummary: {
      ids: originId ? [originId] : [],
      options: originQuery.origins,
      fallback: transaction?.origin ? [transaction.origin] : []
    },
    categorySummary: {
      ids: categoriesIds,
      options: categoryQuery.categories,
      fallback: transaction?.categories
    },
    subCategorySummary: {
      ids: subCategoriesIds,
      options: subCategoryQuery.subCategories,
      fallback: transaction?.subCategories
    },
    originQuery,
    categoryQuery,
    subCategoryQuery,
    relationListElement,
    pagination: {
      ref: setFetchRef,
      canLoadMore: activeQuery.hasNextPage && !activeQuery.isError,
      isLoading: activeQuery.isFetchingNextPage,
      loadMore
    }
  };
}
