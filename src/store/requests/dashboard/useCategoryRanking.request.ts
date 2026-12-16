import { useQueryErrorToast } from "@/hooks/useQueryErrorToast.hook";
import { useCategoryRankingQuery } from "@/store/services/dashboard/dashboard.service";
import type { RankingParams } from "@/store/services/dashboard/dashboardService.types";

export function useCategoryRanking({ type }: RankingParams) {
  const {
    data: categoryData,
    isLoading: isLoadingCategory,
    error
  } = useCategoryRankingQuery({ type: type || undefined });

  useQueryErrorToast(
    error,
    "Houve um erro ao carregar o ranking de categorias"
  );

  return { categoryData, isLoadingCategory };
}
