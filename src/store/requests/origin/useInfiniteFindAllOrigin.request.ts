import { useState } from "react";

import { useSessionQueryArgs } from "@/store/hooks/useSession.hook";
import { useInfiniteFindAllOriginsInfiniteQuery } from "@/store/services/origin/origin.service";
import type { OriginFindAllParams } from "@/store/services/origin/originService.types";
import {
  SortOrder,
  type OmitPagination
} from "@/store/services/services.types";

type UseGetInfiniteOriginFindAllProps = Partial<
  OmitPagination<OriginFindAllParams>
>;
export function useInfiniteFindAllOrigins(
  { name, sortBy, sortOrder }: UseGetInfiniteOriginFindAllProps = {
    sortBy: "updatedAt",
    sortOrder: SortOrder.DESC
  }
) {
  const [filters, setFilters] = useState<OriginFindAllParams>({
    name,
    sortBy,
    sortOrder
  });

  const {
    data: origins,
    isLoading,
    isFetchingNextPage,
    isError,
    hasNextPage,
    fetchNextPage,
    refetch
  } = useInfiniteFindAllOriginsInfiniteQuery(useSessionQueryArgs(filters));

  const formattedOrigins = origins
    ? origins.pages.flatMap((page) => page.data)
    : [];

  return {
    origins: formattedOrigins,
    setOriginsFilters: setFilters,
    isLoading,
    isFetchingNextPage,
    isError,
    hasNextPage,
    fetchNextPage,
    refetch
  };
}
