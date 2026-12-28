import { useSessionQueryArgs } from "@/store/hooks/useSession.hook";
import {
  SortOrder,
  type OmitPagination
} from "@/store/services/services.types";
import { useInfiniteFindAllSubCategoriesInfiniteQuery } from "@/store/services/subCategory/subCategory.service";
import type { SubCategoryFindAllParams } from "@/store/services/subCategory/subCategoryService.types";

type UseGetInfiniteSubCategoryFindAllProps = Partial<
  OmitPagination<SubCategoryFindAllParams>
> & {
  categoriesIds: number[];
};

export function useInfiniteFindAllSubCategories({
  name,
  sortBy = "updatedAt",
  sortOrder = SortOrder.DESC,
  categoriesIds
}: UseGetInfiniteSubCategoryFindAllProps) {
  const {
    currentData: subCategories,
    isFetching,
    isFetchingNextPage,
    isError,
    hasNextPage,
    fetchNextPage,
    refetch
  } = useInfiniteFindAllSubCategoriesInfiniteQuery(
    useSessionQueryArgs({ name, sortBy, sortOrder, categoriesIds }),
    {
      skip: !categoriesIds.length
    }
  );

  const formattedSubCategories = subCategories
    ? subCategories.pages.flatMap((page) => page.data)
    : [];

  return {
    subCategories: formattedSubCategories,
    isLoading: isFetching && !subCategories,
    isFetchingNextPage,
    isError,
    hasNextPage,
    fetchNextPage,
    refetch
  };
}
