import { useQueryErrorToast } from "@/hooks/useQueryErrorToast.hook";
import { useSessionQueryArgs } from "@/store/hooks/useSession.hook";
import { useTransactionRankingQuery } from "@/store/services/dashboard/dashboard.service";
import type { RankingParams } from "@/store/services/dashboard/dashboardService.types";

export function useTransactionRanking({ type }: RankingParams) {
  const {
    data: transactionData,
    isLoading: isLoadingTransaction,
    error
  } = useTransactionRankingQuery(
    useSessionQueryArgs({ type: type || undefined })
  );

  useQueryErrorToast(
    error,
    "Houve um erro ao carregar o ranking de transações"
  );

  return { transactionData, isLoadingTransaction };
}
