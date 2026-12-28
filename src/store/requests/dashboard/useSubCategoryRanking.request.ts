import { useQueryErrorToast } from "@/hooks/useQueryErrorToast.hook";
import { useSessionQueryArgs } from "@/store/hooks/useSession.hook";
import { useSubCategoryRankingQuery } from "@/store/services/dashboard/dashboard.service";
import type { RankingParams } from "@/store/services/dashboard/dashboardService.types";

export function useSubCategoryRanking({ type }: RankingParams) {
  const {
    data: subCategoryData,
    isLoading: isLoadingSubCategory,
    error
  } = useSubCategoryRankingQuery(
    useSessionQueryArgs({ type: type || undefined })
  );

  useQueryErrorToast(
    error,
    "Houve um erro ao carregar o ranking de subcategorias"
  );

  return { subCategoryData, isLoadingSubCategory };
}
