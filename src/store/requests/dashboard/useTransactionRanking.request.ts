import { useQueryErrorToast } from "@/hooks/useQueryErrorToast.hook";
import { useTransactionRankingQuery } from "@/store/services/dashboard/dashboard.service";
import type { RankingParams } from "@/store/services/dashboard/dashboardService.types";

export function useTransactionRanking({ type }: RankingParams) {
  const {
    data: transactionData,
    isLoading: isLoadingTransaction,
    error
  } = useTransactionRankingQuery({ type: type || undefined });

  useQueryErrorToast(
    error,
    "Houve um erro ao carregar o ranking de transações"
  );

  return { transactionData, isLoadingTransaction };
}
