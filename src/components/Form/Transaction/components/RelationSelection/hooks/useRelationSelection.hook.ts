import { useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import type { Transaction } from "@/entities/transaction.entity";
import { useInfiniteQueryObserver } from "@/hooks/useInfiniteQueryObserver.hook";
import { useInfiniteFindAllCategories } from "@/store/requests/category/useInfiniteFindAllCategory.request";
import { useInfiniteFindAllOrigins } from "@/store/requests/origin/useInfiniteFindAllOrigin.request";

import type { TransactionStepName } from "../../../hooks/useTransactionSteps.hook";
import type { TransactionFormSchemaType } from "../../../TransactionForm.schema";

export const RELATION_GROUPS = {
  ORIGIN: "originId",
  CATEGORIES: "categoryIds"
} as const;

export function useRelationSelection(
  step: TransactionStepName,
  transaction?: Transaction
) {
  const { control } = useFormContext<TransactionFormSchemaType>();
  const [originId, categoryIds] = useWatch({
    control,
    name: ["originId", "categoryIds"]
  });
  const originQuery = useInfiniteFindAllOrigins();
  const categoryQuery = useInfiniteFindAllCategories();
  const relationListElement = useRef<HTMLDivElement>(null);
  const activeQuery = {
    originId: originQuery,
    categoryIds: categoryQuery,
    details: originQuery,
    paymentMethodId: originQuery
  }[step];
  const setFetchRef = useInfiniteQueryObserver({
    fetchNextPage: activeQuery.fetchNextPage,
    hasNextPage: activeQuery.hasNextPage,
    isLoading: activeQuery.isFetchingNextPage,
    rootElement: relationListElement
  });
  function loadMore() {
    void activeQuery.fetchNextPage();
  }

  return {
    control,
    originSummary: {
      ids: originId ? [originId] : [],
      options: originQuery.origins,
      fallback: transaction?.origin ? [transaction.origin] : []
    },
    categorySummary: {
      ids: categoryIds,
      options: categoryQuery.categories,
      fallback: transaction?.categories
    },
    originQuery,
    categoryQuery,
    relationListElement,
    pagination: {
      ref: setFetchRef,
      canLoadMore: activeQuery.hasNextPage && !activeQuery.isError,
      isLoading: activeQuery.isFetchingNextPage,
      loadMore
    }
  };
}
