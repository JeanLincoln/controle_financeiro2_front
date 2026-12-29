import { useSessionQueryArgs } from "@/store/hooks/useSession.hook";
import { useFindAllPaymentMethodsInfiniteQuery } from "@/store/services/paymentMethod/paymentMethod.service";

export function useFindAllPaymentMethods(includeArchived = false) {
  const query = useFindAllPaymentMethodsInfiniteQuery(
    useSessionQueryArgs({ includeArchived })
  );

  return {
    methods: query.currentData?.pages.flatMap(({ data }) => data) ?? [],
    isLoading: query.isFetching && !query.currentData,
    isError: query.isError,
    isFetchingNextPage: query.isFetchingNextPage,
    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
    refetch: query.refetch
  };
}
