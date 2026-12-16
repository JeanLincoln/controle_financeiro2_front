import { useRef, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import type { Transaction } from "@/entities/transaction.entity";
import { useInfiniteQueryObserver } from "@/hooks/useInfiniteQueryObserver.hook";
import { useInfiniteFindAllCategories } from "@/store/requests/category/useInfiniteFindAllCategory.request";
import { useInfiniteFindAllOrigins } from "@/store/requests/origin/useInfiniteFindAllOrigin.request";
import { useInfiniteFindAllSubCategories } from "@/store/requests/subCategory/useInfiniteFindAllSubCategories.request";

import type { TransactionFormSchemaType } from "../../../TransactionForm.schema";

export const RELATION_GROUPS = {
  ORIGIN: "originId",
  CATEGORIES: "categoriesIds",
  SUB_CATEGORIES: "subCategoriesIds"
} as const;

type RelationGroup = (typeof RELATION_GROUPS)[keyof typeof RELATION_GROUPS];

export function useRelationSelection(
  transactionCategories: Transaction["categories"] = []
) {
  const { control } = useFormContext<TransactionFormSchemaType>();
  const [openRelationGroup, setOpenRelationGroup] =
    useState<RelationGroup | null>(RELATION_GROUPS.ORIGIN);
  const [originId, categoriesIds, subCategoriesIds] = useWatch({
    control,
    name: ["originId", "categoriesIds", "subCategoriesIds"]
  });
  const originQuery = useInfiniteFindAllOrigins();
  const categoryQuery = useInfiniteFindAllCategories();
  const subCategoryQuery = useInfiniteFindAllSubCategories({ categoriesIds });
  const categoriesById = new Map(
    [...transactionCategories, ...categoryQuery.categories].map((category) => [
      category.id,
      category
    ])
  );
  const selectedCategories = categoriesIds.flatMap((id) => {
    const category = categoriesById.get(id);
    return category ? [category] : [];
  });
  const relationListElement = useRef<HTMLDivElement>(null);
  const activeQuery = {
    originId: originQuery,
    categoriesIds: categoryQuery,
    subCategoriesIds: subCategoryQuery
  }[openRelationGroup ?? RELATION_GROUPS.ORIGIN];
  const setFetchRef = useInfiniteQueryObserver({
    fetchNextPage: activeQuery.fetchNextPage,
    hasNextPage: activeQuery.hasNextPage,
    isLoading: activeQuery.isFetchingNextPage,
    rootElement: relationListElement
  });
  function toggleRelationGroup(group: RelationGroup) {
    setOpenRelationGroup((current) => (current === group ? null : group));
  }

  return {
    control,
    selectedCategories,
    originId,
    categoriesIds,
    subCategoriesIds,
    originQuery,
    categoryQuery,
    subCategoryQuery,
    relationListElement,
    setFetchRef,
    activeQuery,
    openRelationGroup,
    toggleRelationGroup,
    canSelectSubCategories: categoriesIds.length > 0
  };
}
