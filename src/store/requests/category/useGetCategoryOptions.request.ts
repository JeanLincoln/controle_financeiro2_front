import { toast } from "sonner";

import { useSessionQueryArgs } from "@/store/hooks/useSession.hook";
import { useInfiniteFindAllCategoriesInfiniteQuery } from "@/store/services/category/category.service";
import type { CategoryFindAllParams } from "@/store/services/category/categoryService.types";
import type { OmitPagination } from "@/store/services/services.types";

export function useGetInfiniteCategoryOptions(
  filters: OmitPagination<CategoryFindAllParams>
) {
  const {
    currentData: categories,
    isLoading,
    isFetching,
    isError,
    fetchNextPage,
    hasNextPage
  } = useInfiniteFindAllCategoriesInfiniteQuery(useSessionQueryArgs(filters));

  if (isError) {
    toast.error("Houve um erro ao buscar as opções de categoria.");
  }

  const categoriesOptions =
    categories?.pages
      .flatMap((page) => page.data)
      .map(({ id, name }) => ({ id, name })) ?? [];

  return {
    categoriesOptions,
    fetchNextPage,
    hasNextPage,
    isLoading: isLoading || isFetching
  };
}
