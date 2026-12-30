import { useState } from "react";

import { useSessionQueryArgs } from "@/store/hooks/useSession.hook";
import { useInfiniteFindAllCategoriesInfiniteQuery } from "@/store/services/category/category.service";
import type { CategoryFindAllParams } from "@/store/services/category/categoryService.types";
import type { OmitPagination } from "@/store/services/services.types";

type UseGetInfiniteCategoryFindAllProps = Partial<
  OmitPagination<CategoryFindAllParams>
>;
export function useInfiniteFindAllCategories(
  initialFilters: UseGetInfiniteCategoryFindAllProps = {}
) {
  const [filters, setFilters] = useState<CategoryFindAllParams>(initialFilters);

  const {
    data: categories,
    isLoading,
    isFetchingNextPage,
    isError,
    hasNextPage,
    fetchNextPage,
    refetch
  } = useInfiniteFindAllCategoriesInfiniteQuery(useSessionQueryArgs(filters));

  const formattedCategories = (
    categories?.pages.flatMap((page) => page.data) ?? []
  )
    .filter((category) => !category.isArchived)
    .map((category) => ({
      ...category,
      description: category.description ?? "",
      color: category.color ?? "",
      icon: category.icon ?? ""
    }));

  return {
    categories: formattedCategories,
    setCategoriesFilters: setFilters,
    isLoading,
    isFetchingNextPage,
    isError,
    hasNextPage,
    fetchNextPage,
    refetch
  };
}
