import { useQueryErrorToast } from "@/hooks/useQueryErrorToast.hook";
import { useSessionQueryArgs } from "@/store/hooks/useSession.hook";
import { useOriginRankingQuery } from "@/store/services/dashboard/dashboard.service";
import type { RankingParams } from "@/store/services/dashboard/dashboardService.types";

export function useOriginRanking({ type }: RankingParams) {
  const {
    data: originData,
    isLoading: isLoadingOrigin,
    error
  } = useOriginRankingQuery(useSessionQueryArgs({ type: type || undefined }));

  useQueryErrorToast(error, "Houve um erro ao carregar o ranking de origens");

  return { originData, isLoadingOrigin };
}
