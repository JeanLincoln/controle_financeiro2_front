import { useState } from "react";
import { toast } from "sonner";

import { transactionFormDefaultValues } from "@/screens/Transaction/components/FiltersSection/Transaction.schema";
import { useSessionQueryArgs } from "@/store/hooks/useSession.hook";
import { useFindAllTransactionsQuery } from "@/store/services/transaction/transaction.service";
import type { TransactionFindAllParams } from "@/store/services/transaction/transactionService.types";

export function useFindAllTransactions() {
  const [filters, setFilters] = useState<TransactionFindAllParams>(
    transactionFormDefaultValues
  );
  const {
    data: transactions,
    isLoading,
    isFetching,
    isError
  } = useFindAllTransactionsQuery(useSessionQueryArgs(filters));

  if (isError) {
    toast.error(
      "Houve um erro ao buscar as transações, tente novamente mais tarde!"
    );
  }

  return {
    transactions,
    setTransactionsFilters: setFilters,
    isLoading: isLoading || isFetching
  };
}
