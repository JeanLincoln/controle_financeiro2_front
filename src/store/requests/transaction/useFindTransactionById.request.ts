import { useSessionQueryArgs } from "@/store/hooks/useSession.hook";
import { useFindTransactionByIdQuery } from "@/store/services/transaction/transaction.service";

type UseFindTransactionByIdProps = {
  id?: string;
};

export function useFindTransactionById({ id }: UseFindTransactionByIdProps) {
  const {
    currentData: transaction,
    isLoading,
    isFetching,
    isError,
    refetch
  } = useFindTransactionByIdQuery(useSessionQueryArgs({ id: Number(id) }), {
    skip: !id
  });

  return {
    transaction: id ? transaction : undefined,
    isLoading: (isLoading || isFetching) && !transaction,
    isError,
    refetch
  };
}
