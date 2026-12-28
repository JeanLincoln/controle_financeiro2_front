import type {
  InstallmentScope,
  Transaction
} from "@/entities/transaction.entity";
import { useSessionQueryArgs } from "@/store/hooks/useSession.hook";
import { useFindInstallmentGroupQuery } from "@/store/services/transaction/transaction.service";
import { selectInstallments } from "@/utils/installments.utils";

const INSTALLMENTS_PER_PAGE = 50;

export function useInstallmentSelection(
  transaction: Transaction | undefined,
  scope: InstallmentScope
) {
  const groupId = transaction?.installmentGroupId ?? 0;
  const hasGroup = Boolean(groupId);
  const firstPage = useFindInstallmentGroupQuery(
    useSessionQueryArgs({ groupId, page: 1, limit: INSTALLMENTS_PER_PAGE }),
    { skip: !hasGroup }
  );
  const remainingCount = firstPage.currentData?.remainingCount ?? 0;
  const needsSecondPage = remainingCount > INSTALLMENTS_PER_PAGE;
  const needsThirdPage = remainingCount > INSTALLMENTS_PER_PAGE * 2;
  const secondPage = useFindInstallmentGroupQuery(
    useSessionQueryArgs({ groupId, page: 2, limit: INSTALLMENTS_PER_PAGE }),
    { skip: !hasGroup || !needsSecondPage }
  );
  const thirdPage = useFindInstallmentGroupQuery(
    useSessionQueryArgs({ groupId, page: 3, limit: INSTALLMENTS_PER_PAGE }),
    { skip: !hasGroup || !needsThirdPage }
  );
  const activeQueries = [
    firstPage,
    ...(needsSecondPage ? [secondPage] : []),
    ...(needsThirdPage ? [thirdPage] : [])
  ];
  const rows = activeQueries.flatMap((query) => query.currentData?.data ?? []);
  const selected = transaction
    ? selectInstallments(rows, transaction, scope)
    : [];
  const isLoading =
    hasGroup &&
    activeQueries.some((query) => {
      const isWaitingForData = !query.currentData && !query.isError;
      return query.isFetching || isWaitingForData;
    });

  return {
    selected,
    totalAmount:
      selected.reduce((total, row) => total + Math.round(row.amount * 100), 0) /
      100,
    isLoading,
    isError: hasGroup && activeQueries.some((query) => query.isError),
    refetch: () =>
      activeQueries.forEach((query) => {
        void query.refetch();
      })
  };
}
